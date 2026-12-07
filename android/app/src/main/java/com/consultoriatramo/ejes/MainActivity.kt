package com.consultoriatramo.ejes

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.print.PrintAttributes
import android.print.PrintManager
import android.view.View
import android.view.WindowInsets
import android.window.OnBackInvokedDispatcher
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast

/** TRAMO Ejes: envoltorio nativo mínimo del núcleo web común (assets/web). Sin red, sin librerías. */
class MainActivity : Activity() {

    private lateinit var web: WebView
    private val inicio = "file:///android_asset/web/index.html"

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Solo en la compilación de pruebas (debug): permite inspeccionar la vista web desde el PC.
        if (applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE != 0) WebView.setWebContentsDebuggingEnabled(true)
        val raiz = FrameLayout(this).apply { setBackgroundColor(0xFF041529.toInt()) }
        web = WebView(this).apply { setBackgroundColor(0xFFF6F4EE.toInt()) }
        // Pruebas en emuladores sin GPU (imágenes ATD): render por software solo en debug.
        if (applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE != 0) web.setLayerType(View.LAYER_TYPE_SOFTWARE, null)
        raiz.addView(web, FrameLayout.LayoutParams(-1, -1))
        setContentView(raiz)

        // Android 15+ dibuja de borde a borde: dejamos sitio a las barras del sistema.
        raiz.setOnApplyWindowInsetsListener { v, ins ->
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                val b = ins.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.ime())
                v.setPadding(b.left, b.top, b.right, b.bottom)
            } else {
                @Suppress("DEPRECATION")
                v.setPadding(ins.systemWindowInsetLeft, ins.systemWindowInsetTop, ins.systemWindowInsetRight, ins.systemWindowInsetBottom)
            }
            ins
        }

        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true          // historial en localStorage
            allowFileAccess = false           // los assets siguen accesibles por file:///android_asset
            allowContentAccess = false
            blockNetworkLoads = true          // nada sale a la red desde la vista
            setSupportZoom(false)
            textZoom = 100
        }
        web.webChromeClient = WebChromeClient()    // diálogos confirm() del historial
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, req: WebResourceRequest): Boolean {
                val url = req.url.toString()
                if (url.startsWith("file:///android_asset/")) return false
                abrirFuera(url); return true
            }
        }
        web.addJavascriptInterface(Puente(), "TramoAndroid")
        // Android 13+ (y obligatorio con targetSdk 36): el gesto/botón Atrás llega por OnBackInvokedCallback;
        // onBackPressed() ya no se llama. En versiones anteriores sigue valiendo onBackPressed().
        if (Build.VERSION.SDK_INT >= 33) {
            onBackInvokedDispatcher.registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT) { atras() }
        }
        if (savedInstanceState != null) web.restoreState(savedInstanceState) else web.loadUrl(inicio)
    }

    private fun abrirFuera(url: String) {
        if (!url.startsWith("https://")) return
        try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
        catch (e: ActivityNotFoundException) { Toast.makeText(this, "No hay ninguna app para abrir el enlace", Toast.LENGTH_SHORT).show() }
    }

    private fun imprimir(titulo: String) {
        val pm = getSystemService(PRINT_SERVICE) as PrintManager
        val nombre = "TRAMO-Ejes-diagnostico"
        pm.print(nombre, web.createPrintDocumentAdapter(nombre),
            PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build())
    }

    inner class Puente {
        @JavascriptInterface fun abrir(url: String) { runOnUiThread { abrirFuera(url) } }
        @JavascriptInterface fun imprimir(titulo: String) { runOnUiThread { this@MainActivity.imprimir(titulo) } }
    }

    /**
     * Atrás: primero la pila de pantallas de la web (window.tramoAtras: ejes, historial, etc.);
     * al llegar al inicio, sale de la app. La web es una sola página, no usa historial del WebView.
     */
    private fun atras() {
        if (!::web.isInitialized) { finish(); return }
        web.evaluateJavascript("(window.tramoAtras && window.tramoAtras()) ? 'si' : 'no'") { r ->
            if (r?.contains("si") != true) finish()
        }
    }

    @Deprecated("Solo Android 12 y anteriores; en 13+ se usa OnBackInvokedCallback")
    override fun onBackPressed() = atras()

    override fun onSaveInstanceState(outState: Bundle) { super.onSaveInstanceState(outState); web.saveState(outState) }
    override fun onDestroy() { (web.parent as? FrameLayout)?.removeView(web); web.destroy(); super.onDestroy() }
}
