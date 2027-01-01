package com.example.jellycode

import android.annotation.SuppressLint
import android.app.DownloadManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import java.io.File
import java.io.FileOutputStream

/**
 * JellyCode C Studio — offline C compiler/IDE.
 * The whole IDE is a single self-contained HTML file in assets/index.html.
 * No INTERNET permission: everything runs on the phone.
 */
class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private var filePathCallback: ValueCallback<Array<Uri>>? = null

    private val filePicker =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            val uris: Array<Uri>? = if (result.resultCode == RESULT_OK) {
                result.data?.data?.let { arrayOf(it) }
            } else null
            filePathCallback?.onReceiveValue(uris)
            filePathCallback = null
        }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        webView = WebView(this)
        setContentView(webView)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true          // localStorage: files auto-save
            allowFileAccess = true
            loadWithOverviewMode = true
            useWideViewPort = true
            builtInZoomControls = false
            displayZoomControls = false
            setSupportZoom(false)
            textZoom = 100
        }
        webView.setBackgroundColor(0xFF0B1026.toInt())

        // Lets the IDE's "Download .c" button save into the Downloads folder.
        webView.addJavascriptInterface(DownloadBridge(), "JellyAndroid")
        webView.setDownloadListener { url, _, _, _, _ ->
            if (url.startsWith("blob:")) {
                webView.evaluateJavascript(
                    """
                    (function() {
                      var xhr = new XMLHttpRequest();
                      xhr.open('GET', '$url', true);
                      xhr.responseType = 'blob';
                      xhr.onload = function() {
                        var reader = new FileReader();
                        reader.onloadend = function() {
                          var name = window.__jellyDownloadName || 'main.c';
                          JellyAndroid.saveFile(name, reader.result.split(',')[1]);
                        };
                        reader.readAsDataURL(xhr.response);
                      };
                      xhr.send();
                    })();
                    """.trimIndent(), null
                )
            } else {
                val request = DownloadManager.Request(Uri.parse(url))
                request.setNotificationVisibility(
                    DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
                )
                request.setDestinationInExternalPublicDir(
                    Environment.DIRECTORY_DOWNLOADS, "jellycode-download"
                )
                (getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager).enqueue(request)
            }
        }

        // External links (e.g. the Google Drive backup folder) open in the
        // phone's browser, so the offline IDE itself never navigates away.
        // The app still has no INTERNET permission of its own.
        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, url: String?): Boolean {
                if (url != null && (url.startsWith("http://") || url.startsWith("https://"))) {
                    openExternal(url)
                    return true
                }
                return false
            }
        }
        webView.webChromeClient = object : WebChromeClient() {
            // Import .c file picker
            override fun onShowFileChooser(
                view: WebView?,
                callback: ValueCallback<Array<Uri>>?,
                params: FileChooserParams?
            ): Boolean {
                filePathCallback?.onReceiveValue(null)
                filePathCallback = callback
                val intent = params?.createIntent()
                return if (intent != null) {
                    filePicker.launch(intent)
                    true
                } else {
                    filePathCallback = null
                    false
                }
            }
        }

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState)
        } else {
            webView.loadUrl("file:///android_asset/index.html")
        }
    }

    private fun openExternal(url: String) {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
        } catch (e: Exception) {
            Toast.makeText(this, "Browser khola jayni: $url", Toast.LENGTH_LONG).show()
        }
    }

    inner class DownloadBridge {
        @JavascriptInterface
        fun openUrl(url: String) {
            runOnUiThread { openExternal(url) }
        }

        @JavascriptInterface
        fun saveFile(fileName: String, base64Data: String) {
            try {
                val safeName = fileName.replace(Regex("[^A-Za-z0-9._-]"), "_")
                val dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS)
                    ?: filesDir
                val out = File(dir, safeName)
                FileOutputStream(out).use {
                    it.write(Base64.decode(base64Data, Base64.DEFAULT))
                }
                runOnUiThread {
                    Toast.makeText(
                        this@MainActivity,
                        "Saved: $safeName",
                        Toast.LENGTH_LONG
                    ).show()
                }
            } catch (e: Exception) {
                runOnUiThread {
                    Toast.makeText(
                        this@MainActivity,
                        "Save failed: ${e.message}",
                        Toast.LENGTH_LONG
                    ).show()
                }
            }
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack()
        else super.onBackPressed()
    }
}
