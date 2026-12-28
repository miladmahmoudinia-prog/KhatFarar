package ir.neonshift.race;

import android.app.Activity;
import android.os.Bundle;
import android.hardware.*;
import android.view.Surface;
import android.view.View;
import android.webkit.*;
import java.io.IOException;

public final class MainActivity extends Activity implements SensorEventListener {
    private SensorManager sensors;
    private Sensor gravity;
    private long lastSample;
    @Override public void onAccuracyChanged(Sensor s, int accuracy) {}
    @Override public void onSensorChanged(SensorEvent e) {
        if (e.timestamp-lastSample < 25000000L) return;
        lastSample=e.timestamp;
        float x=e.values[0], y=e.values[1];
        switch(getWindowManager().getDefaultDisplay().getRotation()) {
            case Surface.ROTATION_90: x=y; break;
            case Surface.ROTATION_180: x=-x; break;
            case Surface.ROTATION_270: x=-y; break;
        }
        game.evaluateJavascript("window.sampleTilt && sampleTilt("+(-x/SensorManager.GRAVITY_EARTH)+",true)",null);
    }
    private WebView game;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        sensors=(SensorManager)getSystemService(SENSOR_SERVICE);
        gravity=sensors.getDefaultSensor(Sensor.TYPE_GRAVITY);
        if(gravity==null)gravity=sensors.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
        game = new WebView(this);
        setContentView(game);
        game.setKeepScreenOn(true);
        WebSettings config = game.getSettings();
        config.setAllowFileAccess(false);
        config.setAllowContentAccess(false);
        config.setBlockNetworkLoads(true);
        config.setDomStorageEnabled(true);
        config.setJavaScriptEnabled(true);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest request) {
                String path = request.getUrl().getPath();
                if ("appassets.androidplatform.net".equals(request.getUrl().getHost()) &&
                    ("/index.html".equals(path) || "/three.min.js".equals(path) || "/art.js".equals(path) || "/surfaces.js".equals(path) || "/studio.js".equals(path) || "/game.js".equals(path))) {
                    try {
                        return new WebResourceResponse(path.endsWith("js") ? "application/javascript" : "text/html", "UTF-8", getAssets().open(path.substring(1)));
                    } catch (IOException ignored) { }
                }
                return new WebResourceResponse("text/plain", "UTF-8", null);
            }
        });
        game.loadUrl("https://appassets.androidplatform.net/index.html");
    }
    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    @Override public void onBackPressed() {
        game.evaluateJavascript("typeof state==='undefined'?'menu':state", value -> {
            if ("\"menu\"".equals(value)) finish();
            else game.evaluateJavascript("state==='run'?pause():menu()", null);
        });
    }
    @Override protected void onPause() {
        game.evaluateJavascript("window.pause && pause()", null);
        sensors.unregisterListener(this);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume(); game.onResume();
        if(gravity!=null)sensors.registerListener(this,gravity,SensorManager.SENSOR_DELAY_GAME);
    }
    @Override protected void onDestroy() { game.destroy(); super.onDestroy(); }
}
