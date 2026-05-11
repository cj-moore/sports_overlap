package com.sportsoverlap.finder

import android.annotation.SuppressLint
import android.content.Context
import android.os.Bundle
import android.webkit.*
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import okhttp3.*
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.io.IOException
import java.util.concurrent.TimeUnit

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private val httpClient = OkHttpClient.Builder()
        .connectTimeout(30, TimeUnit.SECONDS)
        .readTimeout(60, TimeUnit.SECONDS)
        .writeTimeout(30, TimeUnit.SECONDS)
        .build()

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webView)

        // Configure WebView
        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true          // enables localStorage
            databaseEnabled = true
            allowFileAccess = true
            allowContentAccess = true
            loadsImagesAutomatically = true
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            useWideViewPort = true
            loadWithOverviewMode = true
            cacheMode = WebSettings.LOAD_DEFAULT
        }

        // Inject native bridge into JavaScript
        webView.addJavascriptInterface(ClaudeBridge(this), "AndroidBridge")

        // Handle console.log from JavaScript for debugging
        webView.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(msg: ConsoleMessage): Boolean {
                android.util.Log.d("WebView", "${msg.message()} [${msg.sourceId()}:${msg.lineNumber()}]")
                return true
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun onReceivedError(view: WebView, req: WebResourceRequest, err: WebResourceError) {
                android.util.Log.e("WebView", "Error: ${err.description}")
            }
        }

        // Load the app HTML from assets
        webView.loadUrl("file:///android_asset/index.html")
    }

    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack()
        else super.onBackPressed()
    }

    // ── Native Bridge: called from JavaScript, runs HTTP on background thread ──
    inner class ClaudeBridge(private val context: Context) {

        /**
         * Called from JavaScript as:
         *   AndroidBridge.callClaude(apiKey, prompt, callbackId)
         *
         * When done, calls back into JS:
         *   window.__claudeCallbacks[callbackId]({success:true, data:"..."})
         *   window.__claudeCallbacks[callbackId]({success:false, error:"..."})
         */
        @JavascriptInterface
        fun callClaude(apiKey: String, prompt: String, callbackId: String) {
            Thread {
                try {
                    val bodyJson = JSONObject().apply {
                        put("model", "claude-sonnet-4-5")
                        put("max_tokens", 2048)
                        put("messages", org.json.JSONArray().apply {
                            put(JSONObject().apply {
                                put("role", "user")
                                put("content", prompt)
                            })
                        })
                    }.toString()

                    val request = Request.Builder()
                        .url("https://api.anthropic.com/v1/messages")
                        .post(bodyJson.toRequestBody("application/json".toMediaType()))
                        .addHeader("x-api-key", apiKey)
                        .addHeader("anthropic-version", "2023-06-01")
                        .addHeader("Content-Type", "application/json")
                        .build()

                    httpClient.newCall(request).execute().use { response ->
                        val responseBody = response.body?.string() ?: ""

                        if (!response.isSuccessful) {
                            val errMsg = try {
                                JSONObject(responseBody).getJSONObject("error").getString("message")
                            } catch (e: Exception) {
                                "HTTP ${response.code}"
                            }
                            callbackError(callbackId, errMsg)
                            return@use
                        }

                        // Extract text content from response
                        val parsed = JSONObject(responseBody)
                        val contentArray = parsed.getJSONArray("content")
                        val sb = StringBuilder()
                        for (i in 0 until contentArray.length()) {
                            val block = contentArray.getJSONObject(i)
                            if (block.getString("type") == "text") {
                                sb.append(block.getString("text"))
                            }
                        }
                        callbackSuccess(callbackId, sb.toString())
                    }

                } catch (e: IOException) {
                    callbackError(callbackId, "Network error: ${e.message}")
                } catch (e: Exception) {
                    callbackError(callbackId, "Error: ${e.message}")
                }
            }.start()
        }

        @JavascriptInterface
        fun saveApiKey(key: String) {
            val prefs = context.getSharedPreferences("sof_prefs", Context.MODE_PRIVATE)
            prefs.edit().putString("api_key", key).apply()
        }

        @JavascriptInterface
        fun loadApiKey(): String {
            val prefs = context.getSharedPreferences("sof_prefs", Context.MODE_PRIVATE)
            return prefs.getString("api_key", "") ?: ""
        }

        @JavascriptInterface
        fun showToast(msg: String) {
            runOnUiThread { Toast.makeText(context, msg, Toast.LENGTH_SHORT).show() }
        }
    }

    private fun callbackSuccess(callbackId: String, data: String) {
        // Escape for JS string injection
        val escaped = data
            .replace("\\", "\\\\")
            .replace("'", "\\'")
            .replace("\n", "\\n")
            .replace("\r", "\\r")

        runOnUiThread {
            webView.evaluateJavascript(
                "window.__claudeCallbacks && window.__claudeCallbacks['$callbackId'] && " +
                "window.__claudeCallbacks['$callbackId']({success:true, data:'$escaped'})",
                null
            )
        }
    }

    private fun callbackError(callbackId: String, error: String) {
        val escaped = error.replace("'", "\\'").replace("\n", " ")
        runOnUiThread {
            webView.evaluateJavascript(
                "window.__claudeCallbacks && window.__claudeCallbacks['$callbackId'] && " +
                "window.__claudeCallbacks['$callbackId']({success:false, error:'$escaped'})",
                null
            )
        }
    }
}
