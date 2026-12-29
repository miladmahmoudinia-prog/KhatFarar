package ir.neonshift.race

import android.os.Handler
import android.os.Looper
import ir.cafebazaar.poolakey.*
import ir.cafebazaar.poolakey.config.*
import ir.cafebazaar.poolakey.entity.*
import ir.cafebazaar.poolakey.request.PurchaseRequest
import ir.tapsell.plus.*
import ir.tapsell.plus.model.*
import org.godotengine.godot.Godot
import org.godotengine.godot.GodotActivity
import org.godotengine.godot.plugin.*

class PortActivity : GodotActivity() {
    override fun getHostPlugins(engine: Godot): Set<GodotPlugin> = setOf(Store(engine, this))
}

class Store(engine: Godot, private val host: PortActivity) : GodotPlugin(engine) {
    override fun getPluginName() = "KhatStore"
    override fun getPluginSignals() = setOf(
        SignalInfo("delivery", String::class.java, String::class.java),
        SignalInfo("feedback", String::class.java)
    )
    private val catalog = setOf("kf_15000","kf_60000","kf_180000")
    private val main = Handler(Looper.getMainLooper())
    private var connection: Connection? = null
    private val billing by lazy {
        Payment(context = host, config = PaymentConfiguration(SecurityCheck.Enable(BuildConfig.BAZAAR_RSA)))
    }
    private val pending = mutableSetOf<String>()
    private fun message(text: String) = emitSignal("feedback", text)
    private fun failed() = message("اتصال به بازار برقرار نشد")
    @UsedByGodot fun canBuy() = BuildConfig.BAZAAR_RSA.isNotBlank()
    @UsedByGodot fun canWatch() = BuildConfig.TAPSELL_KEY.isNotBlank() && BuildConfig.TAPSELL_ZONE.isNotBlank()
    private fun connected(action: () -> Unit) {
        host.runOnUiThread {
            if (!canBuy()) return@runOnUiThread
            if (connection?.getState() == ConnectionState.Connected) action()
            else connection = billing.connect {
                connectionSucceed { action() }
                connectionFailed { failed() }
                disconnected { failed() }
            }
        }
    }
    private fun deliver(p: PurchaseInfo) {
        if (p.packageName != host.packageName || p.purchaseState != PurchaseState.PURCHASED ||
            p.productId !in catalog || p.purchaseToken.isBlank()) return message("خرید تأیید نشد")
        pending.add(p.purchaseToken)
        emitSignal("delivery",p.productId,p.purchaseToken)
    }
    @UsedByGodot fun restore() {
        connected {
            billing.getPurchasedProducts {
                querySucceed { items ->
                    val valid = items.filter { it.productId in catalog }
                    valid.forEach(::deliver)
                    if (valid.isEmpty()) message("")
                }
                queryFailed { failed() }
            }
        }
    }
    @UsedByGodot fun buy(sku: String) {
        if (sku !in catalog) return
        connected {
            billing.purchaseProduct(host.activityResultRegistry, PurchaseRequest(sku)) {
                purchaseSucceed { deliver(it) }
                purchaseCanceled { message("خرید لغو شد") }
                purchaseFailed { message("پرداخت ناموفق بود") }
                failedToBeginFlow { failed() }
            }
        }
    }
    @UsedByGodot fun consume(token: String) {
        host.runOnUiThread {
            if (pending.remove(token)) billing.consumeProduct(token) {
                consumeSucceed {}
                consumeFailed { message("خرید ثبت شد، برای تکمیل بازیابی کن") }
            }
        }
    }
    private var initialized = false
    private var serial = 0
    private var showing = false
    @UsedByGodot fun watch() {
        host.runOnUiThread {
            if (!canWatch() || showing) return@runOnUiThread
            val id = ++serial
            fun error() {
                if (id != serial) return
                serial++
                showing = false
                message("ویدیو در دسترس نیست")
            }
            main.postDelayed({ if (!showing) error() }, 15000)
            fun load() {
                if (id != serial) return
                TapsellPlus.requestRewardedVideoAd(host, BuildConfig.TAPSELL_ZONE, object : AdRequestCallback() {
                    override fun error(reason: String) { main.post { if (id == serial) unavailable(id) } }
                    override fun response(ad: TapsellPlusAdModel) {
                        main.post {
                            if (id != serial || host.isDestroyed || host.isFinishing) return@post
                            showing = true
                            TapsellPlus.showRewardedVideoAd(host, ad.responseId, object : AdShowListener() {
                                override fun onRewarded(model: TapsellPlusAdModel) {
                                    if (serial != id) return
                                    serial++
                                    showing = false
                                    emitSignal("delivery","reward","")
                                }
                                override fun onClosed(model: TapsellPlusAdModel) {
                                    main.postDelayed({ if (serial == id) {
                                        serial++
                                        showing = false
                                        message("ویدیو کامل نشد")
                                    } }, 700)
                                }
                                override fun onError(model: TapsellPlusErrorModel) { unavailable(id) }
                            })
                        }
                    }
                })
            }
            if (initialized) load()
            else TapsellPlus.initialize(host, BuildConfig.TAPSELL_KEY, object : TapsellPlusInitListener {
                override fun onInitializeSuccess(network: AdNetworks) {
                    if (network.name == "TAPSELL" && !initialized) {
                        initialized = true
                        main.post { load() }
                    }
                }
                override fun onInitializeFailed(network: AdNetworks, reason: AdNetworkError) {
                    if (network.name == "TAPSELL") unavailable(id)
                }
            })
        }
    }
    private fun unavailable(id: Int) {
        if (id != serial) return
        serial++
        showing = false
        message("ویدیو در دسترس نیست")
    }
    override fun onMainDestroy() {
        serial++
        main.removeCallbacksAndMessages(null)
        connection?.disconnect()
    }
}
