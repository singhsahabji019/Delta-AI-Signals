package com.deltaaisignals.app;

import android.app.*;
import android.content.*;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;

public class SignalMonitorService extends Service {
  private static final String API = "https://api.india.delta.exchange/v2";
  private static final String ALERTS = "delta_signal_alerts";
  private static final String STATUS = "delta_monitor_status";
  private static final int FOREGROUND_ID = 7401;
  private Handler handler;
  private ExecutorService executor;
  private volatile boolean busy = false;

  private final Runnable tick = new Runnable() {
    @Override public void run() {
      if (busy) { handler.postDelayed(this, 60000); return; }
      busy = true;
      executor.execute(() -> {
        try { scanMarkets(); } catch (Exception ignored) {}
        finally { busy = false; handler.postDelayed(tick, 60000); }
      });
    }
  };

  static class Candle {
    long time; double open, high, low, close; int count;
    Candle(long t, double o, double h, double l, double c) {
      time=t; open=o; high=h; low=l; close=c; count=1;
    }
    void add(double h, double l, double c) {
      high=Math.max(high,h); low=Math.min(low,l); close=c; count++;
    }
  }

  @Override public void onCreate() {
    super.onCreate();
    handler = new Handler(Looper.getMainLooper());
    executor = Executors.newSingleThreadExecutor();
    createChannels();
  }

  private void createChannels() {
    if (Build.VERSION.SDK_INT >= 26) {
      NotificationManager nm = getSystemService(NotificationManager.class);
      NotificationChannel alerts = new NotificationChannel(ALERTS, "Crypto signal alerts", NotificationManager.IMPORTANCE_HIGH);
      alerts.setDescription("10-minute engulfing BUY/SELL alerts with beep sound");
      Uri beep = Uri.parse("android.resource://" + getPackageName() + "/" + R.raw.signal_beep);
      AudioAttributes attrs = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
      alerts.setSound(beep, attrs);
      alerts.enableVibration(true);
      nm.createNotificationChannel(alerts);
      NotificationChannel status = new NotificationChannel(STATUS, "Signal monitor", NotificationManager.IMPORTANCE_LOW);
      status.setSound(null, null);
      status.setShowBadge(false);
      nm.createNotificationChannel(status);
    }
  }

  @Override public int onStartCommand(Intent intent, int flags, int startId) {
    startForeground(FOREGROUND_ID, buildNotification(STATUS, "Delta Signal Pro", "10-minute crypto signal monitoring is active", true));
    handler.removeCallbacks(tick);
    handler.post(tick);
    return START_STICKY;
  }

  private Notification buildNotification(String channel, String title, String body, boolean ongoing) {
    Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, channel) : new Notification.Builder(this);
    Intent open = new Intent(this, MainActivity.class);
    PendingIntent pi = PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
    b.setSmallIcon(android.R.drawable.ic_dialog_info).setContentTitle(title).setContentText(body).setContentIntent(pi).setOngoing(ongoing).setAutoCancel(!ongoing);
    if (Build.VERSION.SDK_INT < 26) b.setSound(Settings.System.DEFAULT_NOTIFICATION_URI);
    return b.build();
  }

  private JSONObject getJson(String urlText) throws Exception {
    HttpURLConnection con = (HttpURLConnection) new URL(urlText).openConnection();
    con.setRequestMethod("GET"); con.setConnectTimeout(10000); con.setReadTimeout(10000);
    con.setRequestProperty("Accept", "application/json");
    int code = con.getResponseCode();
    InputStream in = code >= 200 && code < 300 ? con.getInputStream() : con.getErrorStream();
    if (in == null) { con.disconnect(); throw new IOException("HTTP " + code); }
    BufferedReader br = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8));
    StringBuilder sb = new StringBuilder(); String line;
    while ((line=br.readLine()) != null) sb.append(line);
    br.close(); con.disconnect();
    if (code < 200 || code >= 300) throw new IOException("HTTP " + code);
    return new JSONObject(sb.toString());
  }

  private void scanMarkets() throws Exception {
    long now = System.currentTimeMillis()/1000L;
    JSONObject productsJson = getJson(API + "/products?page_size=100");
    JSONArray products = productsJson.optJSONArray("result");
    if (products == null) return;
    int scanned = 0;
    for (int i=0; i<products.length() && scanned<100; i++) {
      JSONObject p = products.optJSONObject(i);
      if (p == null || !"live".equals(p.optString("state")) || !"perpetual_futures".equals(p.optString("contract_type"))) continue;
      String symbol = p.optString("symbol", "");
      if (symbol.isEmpty()) continue;
      scanned++;
      try { checkSymbol(symbol, now); } catch (Exception ignored) {}
    }
  }

  private void checkSymbol(String symbol, long now) throws Exception {
    long start = now - 3600;
    String url = API + "/history/candles?resolution=5m&symbol=" + URLEncoder.encode(symbol, "UTF-8") + "&start=" + start + "&end=" + now;
    JSONArray arr = getJson(url).optJSONArray("result");
    if (arr == null) return;
    ArrayList<JSONObject> raw = new ArrayList<>();
    for (int i=0; i<arr.length(); i++) { JSONObject o=arr.optJSONObject(i); if(o!=null) raw.add(o); }
    raw.sort(Comparator.comparingLong(o -> o.optLong("time")));
    TreeMap<Long,Candle> grouped = new TreeMap<>();
    for (JSONObject o : raw) {
      long t=o.optLong("time"), bucket=(t/600L)*600L;
      double op=o.optDouble("open", Double.NaN), hi=o.optDouble("high", Double.NaN), lo=o.optDouble("low", Double.NaN), cl=o.optDouble("close", Double.NaN);
      if (!Double.isFinite(op)||!Double.isFinite(hi)||!Double.isFinite(lo)||!Double.isFinite(cl)) continue;
      Candle c=grouped.get(bucket);
      if(c==null) grouped.put(bucket,new Candle(bucket,op,hi,lo,cl)); else c.add(hi,lo,cl);
    }
    ArrayList<Candle> closed = new ArrayList<>();
    for (Candle c : grouped.values()) if (c.time+600L<=now && c.count>=2) closed.add(c);
    if (closed.size()<2) return;
    Candle prev=closed.get(closed.size()-2), cur=closed.get(closed.size()-1);
    SharedPreferences prefs=getSharedPreferences("signal_alert_state", MODE_PRIVATE);
    String key="last_"+symbol;
    if (prefs.getLong(key,0L)>=cur.time) return;
    prefs.edit().putLong(key,cur.time).apply();
    boolean bull=prev.close<prev.open && cur.close>cur.open && cur.open<=prev.close && cur.close>=prev.open;
    boolean bear=prev.close>prev.open && cur.close<cur.open && cur.open>=prev.close && cur.close<=prev.open;
    if (bull) sendAlert(symbol, "BUY", "Bullish Engulfing", cur.time);
    else if (bear) sendAlert(symbol, "SELL", "Bearish Engulfing", cur.time);
  }

  private void sendAlert(String symbol, String side, String pattern, long candleTime) {
    Notification n=buildNotification(ALERTS, symbol + " — " + side, "10m " + pattern + " • candle closed", false);
    NotificationManager nm=(NotificationManager)getSystemService(NOTIFICATION_SERVICE);
    nm.notify(Objects.hash(symbol, candleTime), n);
  }

  @Override public void onTaskRemoved(Intent rootIntent) { super.onTaskRemoved(rootIntent); }
  @Override public void onDestroy() {
    if (handler != null) handler.removeCallbacksAndMessages(null);
    if (executor != null) executor.shutdownNow();
    super.onDestroy();
  }
  @Override public IBinder onBind(Intent intent) { return null; }
}
