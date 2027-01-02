package com.iney.rubicon.mobile

import android.Manifest
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.media.MediaRecorder
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.util.Base64
import android.view.View
import android.view.WindowManager
import android.webkit.WebView
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import app.tauri.PermissionState
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.Permission
import app.tauri.annotation.PermissionCallback
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSArray
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin
import java.io.File
import kotlin.math.min

@InvokeArg
class StartListeningArgs {
    var language: String = "en-US"
    var preferOffline: Boolean = false
}

@InvokeArg
class HapticArgs {
    var kind: String = "tap"
}

@InvokeArg
class KeepScreenArgs {
    var enabled: Boolean = false
}

@TauriPlugin(
    permissions = [
        Permission(strings = [Manifest.permission.RECORD_AUDIO], alias = "microphone")
    ]
)
class IneyMobilePlugin(private val activity: Activity) : Plugin(activity) {
    private var webView: WebView? = null
    private var speechRecognizer: SpeechRecognizer? = null
    private var isListening = false
    private var isAborting = false
    private var lastRmsSentAt = 0L

    private var mediaRecorder: MediaRecorder? = null
    private var recordFile: File? = null
    private var recordStartMs = 0L
    private val mainHandler = Handler(Looper.getMainLooper())
    private var rmsPoller: Runnable? = null

    private var lastTopDp = 0
    private var lastBottomDp = 0
    private var lastImeDp = 0

    override fun load(webView: WebView) {
        super.load(webView)
        this.webView = webView

        activity.runOnUiThread {
            try {
                // Разрешаем Web Audio и озвучку без лишнего жеста, убираем белую вспышку и резинку прокрутки
                webView.settings.mediaPlaybackRequiresUserGesture = false
                webView.overScrollMode = View.OVER_SCROLL_NEVER
                webView.setBackgroundColor(Color.parseColor("#080d14"))

                // Тёмные системные панели (белые иконки поверх тёмного нуарного фона)
                val window = activity.window
                val controller = WindowCompat.getInsetsController(window, webView)
                controller.isAppearanceLightStatusBars = false
                controller.isAppearanceLightNavigationBars = false

                // Передаём точные safe-area и высоту клавиатуры в CSS (Android 15/16 edge-to-edge)
                val pushInsets = { insets: WindowInsetsCompat ->
                    val density = activity.resources.displayMetrics.density.coerceAtLeast(1f)
                    val bars = insets.getInsets(
                        WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
                    )
                    val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
                    val topDp = (bars.top / density).toInt()
                    val botDp = (bars.bottom / density).toInt()
                    val imeDp = ((ime.bottom - bars.bottom).coerceAtLeast(0) / density).toInt()
                    lastTopDp = topDp
                    lastBottomDp = botDp
                    lastImeDp = imeDp
                    val obj = JSObject()
                    obj.put("top", topDp)
                    obj.put("bottom", botDp)
                    obj.put("ime", imeDp)
                    emitJsEvent("insets", obj)
                }
                ViewCompat.setOnApplyWindowInsetsListener(webView) { v, insets ->
                    pushInsets(insets)
                    ViewCompat.onApplyWindowInsets(v, insets)
                }
                ViewCompat.getRootWindowInsets(webView)?.let { pushInsets(it) }
                ViewCompat.requestApplyInsets(webView)
            } catch (_: Throwable) {
            }

            // Перехват системной кнопки «Назад» для закрытия словаря / блокнота / паузы
            if (activity is ComponentActivity) {
                activity.onBackPressedDispatcher.addCallback(
                    activity,
                    object : OnBackPressedCallback(true) {
                        override fun handleOnBackPressed() {
                            emitJsEvent("backPressed")
                        }
                    }
                )
            }
        }
    }

    private fun emitJsEvent(type: String, extra: JSObject = JSObject()) {
        extra.put("type", type)
        val payload = extra.toString()
        val wv = webView ?: return
        wv.post {
            try {
                wv.evaluateJavascript(
                    "window.__ineyNativeEvent && window.__ineyNativeEvent($payload);",
                    null
                )
            } catch (_: Throwable) {
            }
        }
    }

    private fun hasMicPermission(): Boolean {
        return ContextCompat.checkSelfPermission(
            activity,
            Manifest.permission.RECORD_AUDIO
        ) == PackageManager.PERMISSION_GRANTED
    }

    @Command
    fun checkSpeechAvailable(invoke: Invoke) {
        val available = try {
            SpeechRecognizer.isRecognitionAvailable(activity)
        } catch (_: Throwable) {
            false
        }
        val ret = JSObject()
        ret.put("available", available)
        ret.put("hasRecorder", true)
        invoke.resolve(ret)
    }

    @Command
    fun checkMicPermission(invoke: Invoke) {
        val granted = hasMicPermission()
        val stateStr = if (granted) {
            "granted"
        } else {
            when (getPermissionState("microphone")) {
                PermissionState.DENIED -> "denied"
                else -> "prompt"
            }
        }
        val ret = JSObject()
        ret.put("granted", granted)
        ret.put("state", stateStr)
        invoke.resolve(ret)
    }

    @Command
    fun requestMicPermission(invoke: Invoke) {
        if (hasMicPermission()) {
            val ret = JSObject()
            ret.put("granted", true)
            ret.put("state", "granted")
            invoke.resolve(ret)
            return
        }
        requestPermissionForAlias("microphone", invoke, "micPermissionCallback")
    }

    @PermissionCallback
    private fun micPermissionCallback(invoke: Invoke) {
        val granted = hasMicPermission()
        val ret = JSObject()
        ret.put("granted", granted)
        ret.put("state", if (granted) "granted" else "denied")
        invoke.resolve(ret)
    }

    private fun destroyRecognizerOnUi() {
        isListening = false
        try {
            speechRecognizer?.destroy()
        } catch (_: Throwable) {
        }
        speechRecognizer = null
    }

    @Command
    fun startListening(invoke: Invoke) {
        val args = invoke.parseArgs(StartListeningArgs::class.java)
        if (!hasMicPermission()) {
            emitJsEvent("speechError", JSObject().put("error", "not-allowed"))
            emitJsEvent("speechEnd")
            invoke.resolve(JSObject().put("ok", false))
            return
        }

        activity.runOnUiThread {
            destroyRecognizerOnUi()
            isAborting = false
            lastRmsSentAt = 0L

            if (!SpeechRecognizer.isRecognitionAvailable(activity)) {
                emitJsEvent("speechError", JSObject().put("error", "service-not-allowed"))
                emitJsEvent("speechEnd")
                invoke.resolve(JSObject().put("ok", false))
                return@runOnUiThread
            }

            try {
                val sr = SpeechRecognizer.createSpeechRecognizer(activity)
                speechRecognizer = sr
                sr.setRecognitionListener(object : RecognitionListener {
                    override fun onReadyForSpeech(params: Bundle?) {
                        isListening = true
                        emitJsEvent("speechReady")
                    }

                    override fun onBeginningOfSpeech() {}

                    override fun onRmsChanged(rmsdB: Float) {
                        val now = SystemClock.elapsedRealtime()
                        if (now - lastRmsSentAt < 45L) return
                        lastRmsSentAt = now
                        val norm = ((rmsdB + 2f) / 12f).coerceIn(0f, 1f)
                        emitJsEvent("speechRms", JSObject().put("rms", norm.toDouble()))
                    }

                    override fun onBufferReceived(buffer: ByteArray?) {}

                    override fun onEndOfSpeech() {
                        emitJsEvent("speechRms", JSObject().put("rms", 0.0))
                    }

                    override fun onError(error: Int) {
                        val wasAborting = isAborting
                        destroyRecognizerOnUi()
                        if (wasAborting) return
                        val errName = when (error) {
                            SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "not-allowed"
                            SpeechRecognizer.ERROR_NETWORK,
                            SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "network"
                            SpeechRecognizer.ERROR_NO_MATCH,
                            SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "no-speech"
                            SpeechRecognizer.ERROR_AUDIO -> "audio-capture"
                            SpeechRecognizer.ERROR_RECOGNIZER_BUSY -> "aborted"
                            else -> "service-error-$error"
                        }
                        emitJsEvent(
                            "speechError",
                            JSObject().put("error", errName).put("code", error)
                        )
                        emitJsEvent("speechEnd")
                    }

                    override fun onResults(results: Bundle?) {
                        val matches = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                        val best = matches?.firstOrNull()?.trim() ?: ""
                        val alts = JSArray()
                        matches?.forEach { alts.put(it) }
                        destroyRecognizerOnUi()
                        emitJsEvent(
                            "speechFinal",
                            JSObject().put("text", best).put("alternatives", alts)
                        )
                        emitJsEvent("speechEnd")
                    }

                    override fun onPartialResults(partialResults: Bundle?) {
                        val matches = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                        val txt = matches?.firstOrNull()?.trim() ?: ""
                        if (txt.isNotEmpty()) {
                            emitJsEvent("speechPartial", JSObject().put("text", txt))
                        }
                    }

                    override fun onEvent(eventType: Int, params: Bundle?) {}
                })

                val lang = if (args.language.isNotBlank()) args.language else "en-US"
                val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                    putExtra(
                        RecognizerIntent.EXTRA_LANGUAGE_MODEL,
                        RecognizerIntent.LANGUAGE_MODEL_FREE_FORM
                    )
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang)
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang)
                    putExtra(RecognizerIntent.EXTRA_ONLY_RETURN_LANGUAGE_PREFERENCE, false)
                    putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                    putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3)
                    putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1600L)
                    putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 1300L)
                    if (args.preferOffline && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true)
                    }
                }
                sr.startListening(intent)
                isListening = true
                invoke.resolve(JSObject().put("ok", true))
            } catch (t: Throwable) {
                destroyRecognizerOnUi()
                emitJsEvent("speechError", JSObject().put("error", "start"))
                emitJsEvent("speechEnd")
                invoke.resolve(JSObject().put("ok", false))
            }
        }
    }

    @Command
    fun stopListening(invoke: Invoke) {
        activity.runOnUiThread {
            val sr = speechRecognizer
            if (sr == null) {
                emitJsEvent("speechEnd")
                invoke.resolve(JSObject().put("ok", true))
                return@runOnUiThread
            }
            try {
                sr.stopListening()
            } catch (_: Throwable) {
                destroyRecognizerOnUi()
                emitJsEvent("speechEnd")
            }
            invoke.resolve(JSObject().put("ok", true))
        }
    }

    @Command
    fun abortListening(invoke: Invoke) {
        activity.runOnUiThread {
            isAborting = true
            try {
                speechRecognizer?.cancel()
            } catch (_: Throwable) {
            }
            destroyRecognizerOnUi()
            invoke.resolve(JSObject().put("ok", true))
        }
    }

    // ─── Нативная запись AAC (.m4a) для дополнительного облачного распознавания Whisper / Groq ───

    private fun stopRmsPoller() {
        rmsPoller?.let { mainHandler.removeCallbacks(it) }
        rmsPoller = null
    }

    private fun releaseRecorder(deleteFile: Boolean) {
        stopRmsPoller()
        try {
            mediaRecorder?.release()
        } catch (_: Throwable) {
        }
        mediaRecorder = null
        if (deleteFile) {
            try {
                recordFile?.delete()
            } catch (_: Throwable) {
            }
            recordFile = null
        }
    }

    @Command
    fun startAudioRecord(invoke: Invoke) {
        if (!hasMicPermission()) {
            invoke.resolve(JSObject().put("ok", false))
            return
        }
        try {
            releaseRecorder(true)
            val file = File(activity.cacheDir, "iney_stt_${System.currentTimeMillis()}.m4a")
            val mr = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                MediaRecorder(activity)
            } else {
                @Suppress("DEPRECATION")
                MediaRecorder()
            }
            mr.setAudioSource(MediaRecorder.AudioSource.VOICE_RECOGNITION)
            mr.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
            mr.setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            mr.setAudioSamplingRate(16000)
            mr.setAudioChannels(1)
            mr.setAudioEncodingBitRate(32000)
            mr.setOutputFile(file.absolutePath)
            mr.prepare()
            mr.start()

            mediaRecorder = mr
            recordFile = file
            recordStartMs = SystemClock.elapsedRealtime()

            val poller = object : Runnable {
                override fun run() {
                    val active = mediaRecorder ?: return
                    try {
                        val amp = active.maxAmplitude
                        val norm = min(1.0, amp / 14000.0)
                        emitJsEvent("speechRms", JSObject().put("rms", norm))
                    } catch (_: Throwable) {
                    }
                    mainHandler.postDelayed(this, 60L)
                }
            }
            rmsPoller = poller
            mainHandler.postDelayed(poller, 60L)

            invoke.resolve(JSObject().put("ok", true))
        } catch (t: Throwable) {
            releaseRecorder(true)
            invoke.resolve(JSObject().put("ok", false))
        }
    }

    @Command
    fun stopAudioRecord(invoke: Invoke) {
        stopRmsPoller()
        emitJsEvent("speechRms", JSObject().put("rms", 0.0))
        val mr = mediaRecorder
        val file = recordFile
        mediaRecorder = null
        recordFile = null

        val durationMs = if (recordStartMs > 0L) {
            (SystemClock.elapsedRealtime() - recordStartMs).coerceAtLeast(0L)
        } else 0L
        recordStartMs = 0L

        if (mr == null || file == null) {
            invoke.resolve(JSObject().put("ok", false).put("base64", "").put("mimeType", "audio/mp4").put("durationMs", 0))
            return
        }

        try {
            mr.stop()
        } catch (_: Throwable) {
        }
        try {
            mr.release()
        } catch (_: Throwable) {
        }

        val b64 = try {
            if (file.exists() && file.length() > 64) {
                Base64.encodeToString(file.readBytes(), Base64.NO_WRAP)
            } else ""
        } catch (_: Throwable) {
            ""
        } finally {
            try {
                file.delete()
            } catch (_: Throwable) {
            }
        }

        val ret = JSObject()
        ret.put("ok", b64.isNotEmpty())
        ret.put("base64", b64)
        ret.put("mimeType", "audio/mp4")
        ret.put("durationMs", durationMs)
        invoke.resolve(ret)
    }

    @Command
    fun cancelAudioRecord(invoke: Invoke) {
        stopRmsPoller()
        try {
            mediaRecorder?.stop()
        } catch (_: Throwable) {
        }
        releaseRecorder(true)
        invoke.resolve(JSObject().put("ok", true))
    }

    // ─── Тактильная отдача (пульс, полиграф, рация, входящий звонок) ───

    private fun getVibrator(): Vibrator? {
        return try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vm = activity.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
                vm?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                activity.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            }
        } catch (_: Throwable) {
            null
        }
    }

    @Command
    fun haptic(invoke: Invoke) {
        val args = invoke.parseArgs(HapticArgs::class.java)
        val vib = getVibrator()
        if (vib == null || !vib.hasVibrator()) {
            invoke.resolve(JSObject().put("ok", false))
            return
        }

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val effect = when (args.kind) {
                    "tap", "click" -> VibrationEffect.createOneShot(12, 85)
                    "ptt" -> VibrationEffect.createOneShot(18, 135)
                    "heartbeat" -> VibrationEffect.createWaveform(
                        longArrayOf(0, 24, 92, 42),
                        intArrayOf(0, 125, 0, 180),
                        -1
                    )
                    "heartbeat-fast" -> VibrationEffect.createWaveform(
                        longArrayOf(0, 28, 68, 50),
                        intArrayOf(0, 165, 0, 225),
                        -1
                    )
                    "spike" -> VibrationEffect.createWaveform(
                        longArrayOf(0, 52, 34, 88),
                        intArrayOf(0, 235, 0, 255),
                        -1
                    )
                    "ring" -> VibrationEffect.createWaveform(
                        longArrayOf(0, 110, 80, 110),
                        intArrayOf(0, 150, 0, 150),
                        -1
                    )
                    "ok" -> VibrationEffect.createWaveform(
                        longArrayOf(0, 16, 42, 24),
                        intArrayOf(0, 115, 0, 165),
                        -1
                    )
                    "warn", "bad" -> VibrationEffect.createWaveform(
                        longArrayOf(0, 44, 38, 68),
                        intArrayOf(0, 200, 0, 235),
                        -1
                    )
                    "heavy" -> VibrationEffect.createOneShot(72, 255)
                    else -> VibrationEffect.createOneShot(14, 100)
                }
                vib.vibrate(effect)
            } else {
                @Suppress("DEPRECATION")
                val ms = when (args.kind) {
                    "tap", "click" -> 12L
                    "ptt" -> 18L
                    "spike", "heavy", "warn", "bad" -> 60L
                    else -> 24L
                }
                @Suppress("DEPRECATION")
                vib.vibrate(ms)
            }
            invoke.resolve(JSObject().put("ok", true))
        } catch (_: Throwable) {
            invoke.resolve(JSObject().put("ok", false))
        }
    }

    @Command
    fun setKeepScreenOn(invoke: Invoke) {
        val args = invoke.parseArgs(KeepScreenArgs::class.java)
        activity.runOnUiThread {
            try {
                if (args.enabled) {
                    activity.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                } else {
                    activity.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                }
            } catch (_: Throwable) {
            }
            invoke.resolve(JSObject().put("ok", true))
        }
    }

    @Command
    fun getInsets(invoke: Invoke) {
        activity.runOnUiThread {
            try {
                val wv = webView
                if (wv != null) {
                    val insets = ViewCompat.getRootWindowInsets(wv)
                    if (insets != null) {
                        val density = activity.resources.displayMetrics.density.coerceAtLeast(1f)
                        val bars = insets.getInsets(
                            WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
                        )
                        val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
                        lastTopDp = (bars.top / density).toInt()
                        lastBottomDp = (bars.bottom / density).toInt()
                        lastImeDp = ((ime.bottom - bars.bottom).coerceAtLeast(0) / density).toInt()
                    }
                }
            } catch (_: Throwable) {
            }
            val ret = JSObject()
            ret.put("top", lastTopDp)
            ret.put("bottom", lastBottomDp)
            ret.put("ime", lastImeDp)
            invoke.resolve(ret)
        }
    }

    @Command
    fun exitApp(invoke: Invoke) {
        activity.runOnUiThread {
            try {
                activity.finish()
            } catch (_: Throwable) {
            }
            invoke.resolve(JSObject().put("ok", true))
        }
    }
}
