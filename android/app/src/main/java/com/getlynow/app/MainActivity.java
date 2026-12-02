package com.getlynow.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;

/** The GETLYNOW app: the site's own app screens, full screen, with the logo while it loads. */
public class MainActivity extends Activity {
    private static final String HOME = "https://www.getlynow.com/";
    private static final int PICK_FILE = 1;
    private static final int BLUE = 0xFF4C5CE6;

    private WebView web;
    private View cover;
    private ValueCallback<Uri[]> filePicker;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);

        web = new WebView(this);
        web.setBackgroundColor(BLUE);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);

        // The logo covers the page until the first one has drawn.
        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.ic_mark_large);
        logo.setScaleType(ImageView.ScaleType.CENTER);
        logo.setBackgroundColor(BLUE);
        cover = logo;

        FrameLayout root = new FrameLayout(this);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        root.addView(cover, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setUserAgentString(s.getUserAgentString() + " GetlynowApp/1.0");
        CookieManager.getInstance().setAcceptCookie(true);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (isOurs(uri)) return false;
                openOutside(uri); // social links and everything else open in their own apps
                return true;
            }

            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                if (cover.getVisibility() != View.VISIBLE) tint(url);
            }

            @Override
            public void onPageCommitVisible(WebView view, String url) {
                uncover(url);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                uncover(url);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) view.loadUrl("file:///android_asset/offline.html");
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePicker != null) filePicker.onReceiveValue(null);
                filePicker = callback;
                try {
                    startActivityForResult(params.createIntent(), PICK_FILE);
                } catch (ActivityNotFoundException e) {
                    filePicker = null;
                    callback.onReceiveValue(null);
                }
                return true;
            }
        });

        if (state != null) web.restoreState(state);
        else web.loadUrl(startUrl(getIntent()));
    }

    private static boolean isOurs(Uri uri) {
        String host = uri.getHost();
        return "https".equals(uri.getScheme()) && ("www.getlynow.com".equals(host) || "getlynow.com".equals(host));
    }

    private static String startUrl(Intent intent) {
        Uri data = intent == null ? null : intent.getData();
        return data != null && isOurs(data) ? data.toString() : HOME;
    }

    private void uncover(String url) {
        if (cover.getVisibility() != View.VISIBLE) return;
        cover.setVisibility(View.GONE);
        tint(url);
    }

    private void openOutside(Uri uri) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (ActivityNotFoundException ignored) {
        }
    }

    /** White bars with dark icons on the site's pages, blue on the offline screen. */
    private void tint(String url) {
        boolean light = url != null && url.startsWith("https://");
        getWindow().setStatusBarColor(light ? Color.WHITE : BLUE);
        getWindow().setNavigationBarColor(light ? Color.WHITE : BLUE);
        int flags = light ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0;
        getWindow().getDecorView().setSystemUiVisibility(flags);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (intent.getData() != null) web.loadUrl(startUrl(intent));
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != PICK_FILE || filePicker == null) return;
        filePicker.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
        filePicker = null;
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
}
