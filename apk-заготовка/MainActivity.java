package ru.mortalkalbas.game;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothServerSocket;
import android.bluetooth.BluetoothSocket;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.Closeable;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Enumeration;
import java.util.List;
import java.util.Set;
import java.util.UUID;

/**
 * Обёртка WebView для игры «Мортал Калбас».
 * Игра лежит в assets/www/ и открывается с file:///android_asset/www/index.html.
 * Для локальной схватки двух телефонов добавлен мост MKAndroid:
 *   - Wi-Fi / хотспот: TCP-сокет (порт 47800) + UDP-поиск хостов (порт 47801, широковещательно);
 *   - Bluetooth: RFCOMM-сокет (insecure) + поиск устройств.
 * События уходят в JS через window.MKNet._onEvent(jsonString).
 */
public class MainActivity extends Activity {
    private static final String START_URL = "file:///android_asset/www/index.html";

    private WebView webView;
    private NetBridge netBridge;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        goFullscreen();

        webView = new WebView(this);
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        if (Build.VERSION.SDK_INT >= 21) {
            s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        }

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (Build.VERSION.SDK_INT >= 21 && request.isForMainFrame()) {
                    showLoadError(String.valueOf(error.getDescription()) + " (" + error.getErrorCode() + ")");
                }
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                Log.d("mk", "console: " + m.message() + " @" + m.lineNumber());
                return true;
            }
        });
        webView.setBackgroundColor(0xFF000000);

        netBridge = new NetBridge(this, webView);
        webView.addJavascriptInterface(netBridge, "MKAndroid");

        setContentView(webView);
        webView.loadUrl(START_URL);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (netBridge != null) netBridge.onPermissionsResult(requestCode, grantResults);
    }

    private void showLoadError(String detail) {
        TextView tv = new TextView(this);
        tv.setText("Не удалось загрузить игру:\n" + detail);
        tv.setTextColor(0xFFFFFFFF);
        tv.setTextSize(18f);
        tv.setPadding(40, 40, 40, 40);
        setContentView(tv);
    }

    private void goFullscreen() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) goFullscreen();
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (webView != null) webView.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
        goFullscreen();
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    /* =================== Локальная сеть: Wi-Fi и Bluetooth =================== */

    public static class NetBridge {
        private static final String TAG = "mknet";
        private static final int REQ_BT = 7911;
        private static final int TCP_PORT = 47800;
        private static final int UDP_PORT = 47801;
        private static final String SVC_NAME = "MortalKalbas";
        private static final UUID SVC_UUID = UUID.fromString("6b1c2f5e-2f3a-4c1e-9f7d-9a1d2b3c4d5e");

        private final Activity act;
        private final WebView web;
        private final Handler ui = new Handler(Looper.getMainLooper());

        private volatile boolean closed = true;
        private volatile ServerSocket tcpServer;
        private volatile DatagramSocket udpSock;
        private volatile BluetoothServerSocket btServer;
        private volatile Closeable socket;
        private volatile OutputStream out;
        private volatile BluetoothAdapter btAdapter;
        private volatile WifiManager.MulticastLock mLock;
        private volatile boolean discovering = false;
        private BroadcastReceiver discReceiver;
        private String pendingBtAction = null;

        NetBridge(Activity act, WebView web) {
            this.act = act;
            this.web = web;
        }

        private void emit(JSONObject o) {
            final String js = "window.MKNet&&window.MKNet._onEvent(" + JSONObject.quote(o.toString()) + ")";
            ui.post(new Runnable() {
                public void run() {
                    try {
                        web.evaluateJavascript(js, null);
                    } catch (Throwable t) {
                    }
                }
            });
        }

        private void emitEv(String ev) {
            try {
                JSONObject o = new JSONObject();
                o.put("ev", ev);
                emit(o);
            } catch (Throwable t) {
            }
        }

        private void emitError(String msg) {
            try {
                JSONObject o = new JSONObject();
                o.put("ev", "error");
                o.put("msg", msg == null ? "ошибка" : msg);
                emit(o);
            } catch (Throwable t) {
            }
        }

        private String deviceName() {
            try {
                String n = Build.MODEL;
                return n == null ? "Android" : n;
            } catch (Throwable t) {
                return "Android";
            }
        }

        private JSONArray localIps() {
            JSONArray arr = new JSONArray();
            try {
                Enumeration<NetworkInterface> e = NetworkInterface.getNetworkInterfaces();
                while (e != null && e.hasMoreElements()) {
                    NetworkInterface ni = e.nextElement();
                    if (ni == null || !ni.isUp() || ni.isLoopback()) continue;
                    Enumeration<InetAddress> a = ni.getInetAddresses();
                    while (a.hasMoreElements()) {
                        InetAddress ia = a.nextElement();
                        if (ia != null && !ia.isLoopbackAddress() && ia.getAddress() != null && ia.getAddress().length == 4) {
                            arr.put(ia.getHostAddress());
                        }
                    }
                }
            } catch (Throwable t) {
            }
            return arr;
        }

        private void acquireMulticastLock() {
            try {
                WifiManager wm = (WifiManager) act.getApplicationContext().getSystemService(Context.WIFI_SERVICE);
                if (wm != null) {
                    mLock = wm.createMulticastLock("mknet");
                    mLock.setReferenceCounted(false);
                    mLock.acquire();
                }
            } catch (Throwable t) {
            }
        }

        private void releaseMulticastLock() {
            try {
                if (mLock != null) mLock.release();
            } catch (Throwable t) {
            }
            mLock = null;
        }

        /* ---------- Разрешения Bluetooth ---------- */

        private boolean hasBtPerms() {
            try {
                if (Build.VERSION.SDK_INT >= 31) {
                    return act.checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) == PackageManager.PERMISSION_GRANTED
                            && act.checkSelfPermission(Manifest.permission.BLUETOOTH_SCAN) == PackageManager.PERMISSION_GRANTED;
                } else if (Build.VERSION.SDK_INT >= 23) {
                    return act.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
                }
            } catch (Throwable t) {
            }
            return true;
        }

        private void requestBtPerms(String action) {
            pendingBtAction = action;
            try {
                if (Build.VERSION.SDK_INT >= 31) {
                    act.requestPermissions(new String[]{
                            Manifest.permission.BLUETOOTH_CONNECT,
                            Manifest.permission.BLUETOOTH_SCAN
                    }, REQ_BT);
                } else {
                    act.requestPermissions(new String[]{
                            Manifest.permission.ACCESS_FINE_LOCATION
                    }, REQ_BT);
                }
            } catch (Throwable t) {
                emitError("Не удалось запросить разрешение Bluetooth");
            }
        }

        void onPermissionsResult(int requestCode, int[] grantResults) {
            if (requestCode != REQ_BT) return;
            boolean ok = grantResults != null && grantResults.length > 0;
            if (grantResults != null) {
                for (int r : grantResults) if (r != PackageManager.PERMISSION_GRANTED) ok = false;
            }
            String pa = pendingBtAction;
            pendingBtAction = null;
            if (!ok) {
                emitError("Нет разрешения на Bluetooth — включи доступ в настройках");
                return;
            }
            if (pa == null) return;
            if (pa.equals("discover")) netDiscover("bt");
            else if (pa.equals("start")) netStart("bt");
            else if (pa.startsWith("connect|")) netConnect("bt", pa.substring(8));
        }

        /* ---------- Приём и отправка ---------- */

        private void startReader(final Closeable sc) {
            new Thread(new Runnable() {
                public void run() {
                    try {
                        InputStream is;
                        if (sc instanceof Socket) is = ((Socket) sc).getInputStream();
                        else is = ((BluetoothSocket) sc).getInputStream();
                        BufferedReader br = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8));
                        String line;
                        while (!closed && (line = br.readLine()) != null) {
                            JSONObject ev = new JSONObject();
                            ev.put("ev", "line");
                            ev.put("data", line);
                            emit(ev);
                        }
                    } catch (Throwable t) {
                    }
                    if (!closed) {
                        closed = true;
                        emitEv("closed");
                    }
                }
            }, "net-reader").start();
        }

        @JavascriptInterface
        public void netSend(String text) {
            OutputStream o = out;
            if (o == null || text == null) return;
            try {
                o.write((text + "\n").getBytes(StandardCharsets.UTF_8));
                o.flush();
            } catch (Throwable t) {
                emitError("Ошибка отправки: " + t.getMessage());
            }
        }

        private void closeAll() {
            closed = true;
            try {
                if (tcpServer != null) tcpServer.close();
            } catch (Throwable t) {
            }
            try {
                if (udpSock != null) udpSock.close();
            } catch (Throwable t) {
            }
            try {
                if (btServer != null) btServer.close();
            } catch (Throwable t) {
            }
            try {
                if (socket != null) socket.close();
            } catch (Throwable t) {
            }
            tcpServer = null;
            udpSock = null;
            btServer = null;
            socket = null;
            out = null;
            stopDiscovery();
            releaseMulticastLock();
        }

        @JavascriptInterface
        public void netDisconnect() {
            closeAll();
        }

        /* ---------- Сервер Wi-Fi (TCP + UDP-отклик) ---------- */

        @JavascriptInterface
        public String netStart(final String mode) {
            closeAll();
            closed = false;
            if ("bt".equals(mode)) {
                BluetoothAdapter ad = BluetoothAdapter.getDefaultAdapter();
                if (ad == null) {
                    emitError("На устройстве нет Bluetooth");
                    return "no_bt";
                }
                if (!hasBtPerms()) {
                    requestBtPerms("start");
                    return "perm";
                }
                if (!ad.isEnabled()) {
                    emitError("Включи Bluetooth и повтори");
                    return "bt_off";
                }
                try {
                    Intent di = new Intent(BluetoothAdapter.ACTION_REQUEST_DISCOVERABLE);
                    di.putExtra(BluetoothAdapter.EXTRA_DISCOVERABLE_DURATION, 300);
                    act.startActivity(di);
                } catch (Throwable t) {
                }
                new Thread(new Runnable() {
                    public void run() {
                        btServerLoop(BluetoothAdapter.getDefaultAdapter());
                    }
                }, "bt-server").start();
            } else {
                new Thread(new Runnable() {
                    public void run() {
                        tcpServerLoop();
                    }
                }, "tcp-server").start();
            }
            return "ok";
        }

        private void tcpServerLoop() {
            try {
                ServerSocket ss = new ServerSocket();
                ss.setReuseAddress(true);
                ss.bind(new InetSocketAddress(TCP_PORT));
                tcpServer = ss;
                JSONObject ev = new JSONObject();
                ev.put("ev", "listening");
                ev.put("mode", "wifi");
                ev.put("port", TCP_PORT);
                ev.put("ips", localIps());
                ev.put("name", deviceName());
                emit(ev);
                startUdpResponder();
                Socket s = ss.accept();
                if (closed) {
                    try {
                        s.close();
                    } catch (Throwable t) {
                    }
                    return;
                }
                socket = s;
                out = s.getOutputStream();
                JSONObject c = new JSONObject();
                c.put("ev", "connected");
                c.put("mode", "wifi");
                c.put("name", deviceName());
                emit(c);
                startReader(s);
            } catch (Throwable e) {
                if (!closed) emitError("Сервер Wi-Fi: " + e.getMessage());
            }
        }

        private void startUdpResponder() {
            try {
                DatagramSocket ds = new DatagramSocket(null);
                ds.setReuseAddress(true);
                ds.setBroadcast(true);
                ds.bind(new InetSocketAddress(UDP_PORT));
                udpSock = ds;
                acquireMulticastLock();
                new Thread(new Runnable() {
                    public void run() {
                        byte[] buf = new byte[256];
                        while (!closed) {
                            try {
                                DatagramSocket d = udpSock;
                                if (d == null) break;
                                DatagramPacket p = new DatagramPacket(buf, buf.length);
                                d.receive(p);
                                String txt = new String(p.getData(), 0, p.getLength(), StandardCharsets.UTF_8);
                                if (txt.startsWith("MK_DISCOVER")) {
                                    JSONObject o = new JSONObject();
                                    o.put("mk", 1);
                                    o.put("port", TCP_PORT);
                                    o.put("name", deviceName());
                                    byte[] rb = o.toString().getBytes(StandardCharsets.UTF_8);
                                    d.send(new DatagramPacket(rb, rb.length, p.getAddress(), p.getPort()));
                                }
                            } catch (Throwable e) {
                                if (closed) break;
                            }
                        }
                    }
                }, "udp-resp").start();
            } catch (Throwable t) {
                // Отклик на поиск не критичен: IP можно ввести вручную
            }
        }

        /* ---------- Клиент Wi-Fi ---------- */

        @JavascriptInterface
        public String netConnect(final String mode, final String target) {
            closeAll();
            closed = false;
            if ("bt".equals(mode)) {
                BluetoothAdapter ad = BluetoothAdapter.getDefaultAdapter();
                if (ad == null) {
                    emitError("На устройстве нет Bluetooth");
                    return "no_bt";
                }
                if (!hasBtPerms()) {
                    requestBtPerms("connect|" + target);
                    return "perm";
                }
                if (!ad.isEnabled()) {
                    emitError("Включи Bluetooth и повтори");
                    return "bt_off";
                }
                new Thread(new Runnable() {
                    public void run() {
                        btClientLoop(BluetoothAdapter.getDefaultAdapter(), target);
                    }
                }, "bt-client").start();
            } else {
                new Thread(new Runnable() {
                    public void run() {
                        try {
                            String ip = target;
                            int port = TCP_PORT;
                            if (ip == null) ip = "";
                            ip = ip.trim();
                            if (ip.contains(":")) {
                                int k = ip.indexOf(':');
                                try {
                                    port = Integer.parseInt(ip.substring(k + 1).trim());
                                } catch (Throwable t) {
                                    port = TCP_PORT;
                                }
                                ip = ip.substring(0, k).trim();
                            }
                            Socket s = new Socket();
                            s.connect(new InetSocketAddress(ip, port), 7000);
                            s.setTcpNoDelay(true);
                            socket = s;
                            out = s.getOutputStream();
                            JSONObject c = new JSONObject();
                            c.put("ev", "connected");
                            c.put("mode", "wifi");
                            c.put("name", deviceName());
                            emit(c);
                            startReader(s);
                        } catch (Throwable e) {
                            if (!closed) emitError("Не удалось подключиться: " + e.getMessage());
                        }
                    }
                }, "tcp-client").start();
            }
            return "ok";
        }

        /* ---------- Bluetooth ---------- */

        private void btServerLoop(BluetoothAdapter ad) {
            try {
                BluetoothServerSocket ss;
                try {
                    ss = ad.listenUsingInsecureRfcommWithServiceRecord(SVC_NAME, SVC_UUID);
                } catch (Throwable e1) {
                    ss = ad.listenUsingRfcommWithServiceRecord(SVC_NAME, SVC_UUID);
                }
                btServer = ss;
                JSONObject ev = new JSONObject();
                ev.put("ev", "listening");
                ev.put("mode", "bt");
                ev.put("name", deviceName());
                emit(ev);
                BluetoothSocket s = ss.accept();
                if (closed) {
                    try {
                        s.close();
                    } catch (Throwable t) {
                    }
                    return;
                }
                socket = s;
                out = s.getOutputStream();
                JSONObject c = new JSONObject();
                c.put("ev", "connected");
                c.put("mode", "bt");
                c.put("name", deviceName());
                emit(c);
                startReader(s);
            } catch (Throwable e) {
                if (!closed) emitError("Bluetooth-сервер: " + e.getMessage());
            }
        }

        private void btClientLoop(BluetoothAdapter ad, String addr) {
            try {
                try {
                    ad.cancelDiscovery();
                } catch (Throwable t) {
                }
                BluetoothDevice dev = ad.getRemoteDevice(addr);
                BluetoothSocket s = null;
                try {
                    s = dev.createInsecureRfcommSocketToServiceRecord(SVC_UUID);
                    s.connect();
                } catch (Throwable e1) {
                    try {
                        if (s != null) s.close();
                    } catch (Throwable t) {
                    }
                    s = dev.createRfcommSocketToServiceRecord(SVC_UUID);
                    s.connect();
                }
                socket = s;
                out = s.getOutputStream();
                JSONObject c = new JSONObject();
                c.put("ev", "connected");
                c.put("mode", "bt");
                c.put("name", deviceName());
                emit(c);
                startReader(s);
            } catch (Throwable e) {
                if (!closed) emitError("Bluetooth-соединение: " + e.getMessage());
            }
        }

        private void emitDevice(BluetoothDevice d, boolean bonded) {
            try {
                JSONObject ev = new JSONObject();
                ev.put("ev", "device");
                ev.put("addr", d.getAddress());
                String n = "";
                try {
                    n = d.getName();
                } catch (Throwable t) {
                }
                ev.put("name", n == null ? "" : n);
                ev.put("bonded", bonded);
                emit(ev);
            } catch (Throwable t) {
            }
        }

        private void stopDiscovery() {
            try {
                if (btAdapter != null && discovering) btAdapter.cancelDiscovery();
            } catch (Throwable t) {
            }
            discovering = false;
            try {
                if (discReceiver != null) act.unregisterReceiver(discReceiver);
            } catch (Throwable t) {
            }
            discReceiver = null;
        }

        private void btDiscover(final BluetoothAdapter ad) {
            try {
                try {
                    if (hasBtPerms()) {
                        Set<BluetoothDevice> bonded = ad.getBondedDevices();
                        if (bonded != null) {
                            for (BluetoothDevice d : bonded) emitDevice(d, true);
                        }
                    }
                } catch (Throwable t) {
                }
                stopDiscovery();
                btAdapter = ad;
                discReceiver = new BroadcastReceiver() {
                    public void onReceive(Context ctx, Intent intent) {
                        try {
                            String a = intent.getAction();
                            if (BluetoothDevice.ACTION_FOUND.equals(a)) {
                                BluetoothDevice d = intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE);
                                if (d != null) emitDevice(d, false);
                            } else if (BluetoothAdapter.ACTION_DISCOVERY_FINISHED.equals(a)) {
                                discovering = false;
                                emitEv("discoverDone");
                            }
                        } catch (Throwable t) {
                        }
                    }
                };
                IntentFilter f = new IntentFilter(BluetoothDevice.ACTION_FOUND);
                f.addAction(BluetoothAdapter.ACTION_DISCOVERY_FINISHED);
                act.registerReceiver(discReceiver, f);
                discovering = ad.startDiscovery();
                if (!discovering) emitEv("discoverDone");
            } catch (Throwable t) {
                emitError("Поиск Bluetooth: " + t.getMessage());
                emitEv("discoverDone");
            }
        }

        private void wifiDiscover() {
            DatagramSocket ds = null;
            try {
                ds = new DatagramSocket();
                ds.setBroadcast(true);
                ds.setSoTimeout(900);
                byte[] tx = "MK_DISCOVER".getBytes(StandardCharsets.UTF_8);
                for (int k = 0; k < 3; k++) {
                    try {
                        ds.send(new DatagramPacket(tx, tx.length, InetAddress.getByName("255.255.255.255"), UDP_PORT));
                    } catch (Throwable t) {
                    }
                }
                long end = System.currentTimeMillis() + 2600;
                byte[] buf = new byte[512];
                List<String> seen = new ArrayList<String>();
                while (System.currentTimeMillis() < end) {
                    DatagramPacket p = new DatagramPacket(buf, buf.length);
                    try {
                        ds.receive(p);
                    } catch (Throwable e) {
                        continue;
                    }
                    try {
                        String txt = new String(p.getData(), 0, p.getLength(), StandardCharsets.UTF_8);
                        JSONObject o = new JSONObject(txt);
                        String ip = p.getAddress().getHostAddress();
                        if (seen.contains(ip)) continue;
                        seen.add(ip);
                        JSONObject ev = new JSONObject();
                        ev.put("ev", "host");
                        ev.put("ip", ip);
                        ev.put("port", o.optInt("port", TCP_PORT));
                        ev.put("name", o.optString("name", "Хост"));
                        emit(ev);
                    } catch (Throwable t) {
                    }
                }
            } catch (Throwable e) {
                emitError("Поиск Wi-Fi: " + e.getMessage());
            } finally {
                try {
                    if (ds != null) ds.close();
                } catch (Throwable t) {
                }
                emitEv("discoverDone");
            }
        }

        @JavascriptInterface
        public String netDiscover(final String mode) {
            if ("bt".equals(mode)) {
                BluetoothAdapter ad = BluetoothAdapter.getDefaultAdapter();
                if (ad == null) {
                    emitError("На устройстве нет Bluetooth");
                    return "no_bt";
                }
                if (!hasBtPerms()) {
                    requestBtPerms("discover");
                    return "perm";
                }
                if (!ad.isEnabled()) {
                    emitError("Включи Bluetooth и повтори");
                    return "bt_off";
                }
                new Thread(new Runnable() {
                    public void run() {
                        btDiscover(BluetoothAdapter.getDefaultAdapter());
                    }
                }, "bt-disc").start();
            } else {
                new Thread(new Runnable() {
                    public void run() {
                        wifiDiscover();
                    }
                }, "udp-disc").start();
            }
            return "ok";
        }
    }
}
