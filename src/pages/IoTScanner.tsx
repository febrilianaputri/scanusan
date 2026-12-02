import { useAppData } from "../data/AppDataContext"
import { useLanguage } from "../i18n"

export default function IoTScanners() {
  const { t } = useLanguage()
  const { data, loading } = useAppData()

  const scanners = data.scanners
  const recentTransactions = data.transactions.slice(0, 12)

  return (
    <div className="flex flex-col gap-5">
      {/* Grid Kartu Scanner */}
      {loading && scanners.length === 0 ? (
        <div
          className="rounded-2xl p-8 text-center text-xs"
          style={{
            background: "var(--card)",
            border: "1px solid var(--border)",
            color: "var(--muted-foreground)",
          }}
        >
          {t("Loading...")}
        </div>
      ) : scanners.length === 0 ? (
        <div
          className="rounded-2xl p-8 text-center text-xs"
          style={{
            background: "var(--card)",
            border: "1px solid var(--border)",
            color: "var(--muted-foreground)",
          }}
        >
          Belum ada data perangkat pemindai di tabel scanners.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {scanners.map((sc) => {
            const isOnline = sc.status === "online"

            return (
              <div
                key={sc.id}
                className="rounded-2xl p-5 flex flex-col gap-4 shadow-sm"
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                }}
              >
                {/* Header Perangkat */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold shrink-0"
                      style={{
                        background: isOnline
                          ? "rgba(106, 168, 79, 0.14)"
                          : "var(--muted)",
                        color: isOnline
                          ? "var(--success)"
                          : "var(--muted-foreground)",
                      }}
                    >
                      📡
                    </div>
                    <div>
                      <h2
                        className="font-display font-semibold text-base"
                        style={{ color: "var(--foreground)" }}
                      >
                        {sc.name}
                      </h2>
                      <p
                        className="text-xs"
                        style={{ color: "var(--muted-foreground)" }}
                      >
                        {sc.version} • ID: {sc.id}
                      </p>
                    </div>
                  </div>

                  <span
                    className="text-xs px-3 py-1 rounded-full font-semibold inline-flex items-center gap-1.5"
                    style={
                      isOnline
                        ? {
                            background: "rgba(106, 168, 79, 0.14)",
                            color: "var(--success)",
                          }
                        : {
                            background: "rgba(217, 83, 79, 0.13)",
                            color: "var(--danger)",
                          }
                    }
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        background: isOnline
                          ? "var(--success)"
                          : "var(--danger)",
                      }}
                    />
                    {isOnline ? "Online" : "Offline"}
                  </span>
                </div>

                {/* Detail Perangkat */}
                {isOnline ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <div
                      className="rounded-xl px-3.5 py-2.5"
                      style={{
                        background: "var(--muted)",
                        border: "1px solid var(--border)",
                      }}
                    >
                      <p
                        className="text-[11px] font-medium"
                        style={{ color: "var(--muted-foreground)" }}
                      >
                        Sinyal WiFi
                      </p>
                      <p
                        className="text-sm font-semibold mt-0.5"
                        style={{ color: "var(--foreground)" }}
                      >
                        {sc.wifiSignal}
                      </p>
                    </div>

                    <div
                      className="rounded-xl px-3.5 py-2.5"
                      style={{
                        background: "var(--muted)",
                        border: "1px solid var(--border)",
                      }}
                    >
                      <p
                        className="text-[11px] font-medium"
                        style={{ color: "var(--muted-foreground)" }}
                      >
                        Pemindaian Terakhir
                      </p>
                      <p
                        className="text-sm font-semibold mt-0.5"
                        style={{ color: "var(--foreground)" }}
                      >
                        {sc.lastScan}
                      </p>
                    </div>

                    <div
                      className="rounded-xl px-3.5 py-2.5"
                      style={{
                        background: "var(--muted)",
                        border: "1px solid var(--border)",
                      }}
                    >
                      <p
                        className="text-[11px] font-medium"
                        style={{ color: "var(--muted-foreground)" }}
                      >
                        Total Pemindaian
                      </p>
                      <p
                        className="text-sm font-semibold mt-0.5"
                        style={{ color: "var(--foreground)" }}
                      >
                        {sc.totalScans}
                      </p>
                    </div>

                    <div
                      className="rounded-xl px-3.5 py-2.5"
                      style={{
                        background: "var(--muted)",
                        border: "1px solid var(--border)",
                      }}
                    >
                      <p
                        className="text-[11px] font-medium"
                        style={{ color: "var(--muted-foreground)" }}
                      >
                        Alamat IP
                      </p>
                      <p
                        className="text-sm font-semibold mt-0.5"
                        style={{ color: "var(--foreground)" }}
                      >
                        {sc.ipAddress}
                      </p>
                    </div>

                    <div
                      className="rounded-xl px-3.5 py-2.5 col-span-2 sm:col-span-1"
                      style={{
                        background: "var(--muted)",
                        border: "1px solid var(--border)",
                      }}
                    >
                      <p
                        className="text-[11px] font-medium"
                        style={{ color: "var(--muted-foreground)" }}
                      >
                        Waktu Aktif
                      </p>
                      <p
                        className="text-sm font-semibold mt-0.5"
                        style={{ color: "var(--foreground)" }}
                      >
                        {sc.uptime}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div
                    className="rounded-xl px-4 py-4 text-xs"
                    style={{
                      background: "var(--muted)",
                      border: "1px solid var(--border)",
                    }}
                  >
                    <p
                      className="font-medium"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      Terakhir terlihat: {sc.lastSeen}
                    </p>
                    <p
                      className="mt-1"
                      style={{ color: "var(--danger)" }}
                    >
                      Perangkat tidak dapat dijangkau. Periksa daya dan jaringan.
                    </p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Aktivitas Pemindaian Langsung (Sinkron dengan Transaksi & Produk) */}
      <div
        className="rounded-2xl p-5 shadow-sm"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: "var(--success)" }}
            />
            <h3
              className="font-display font-semibold text-base"
              style={{ color: "var(--foreground)" }}
            >
              Aktivitas Pemindaian Langsung
            </h3>
          </div>
          <span
            className="text-xs"
            style={{ color: "var(--muted-foreground)" }}
          >
            {recentTransactions.length} transaksi terbaru
          </span>
        </div>

        {recentTransactions.length === 0 ? (
          <p
            className="text-xs py-6 text-center"
            style={{ color: "var(--muted-foreground)" }}
          >
            Belum ada aktivitas pemindaian tercatat.
          </p>
        ) : (
          <div className="flex flex-col divide-y" style={{ borderColor: "var(--border)" }}>
            {recentTransactions.map((tx, idx) => {
              const isOut = tx.type === "out"
              const fullTime = tx.createdAt
                ? new Date(tx.createdAt).toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  })
                : tx.time

              return (
                <div
                  key={tx.id || `${tx.barcode}-${idx}`}
                  className="py-3.5 flex items-center justify-between gap-3 flex-wrap"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="text-xs font-mono"
                        style={{ color: "var(--muted-foreground)" }}
                      >
                        {fullTime}
                      </span>
                      <span
                        className="text-[11px] px-2 py-0.5 rounded-full font-semibold"
                        style={
                          isOut
                            ? {
                                background: "rgba(217, 83, 79, 0.12)",
                                color: "var(--danger)",
                              }
                            : {
                                background: "rgba(106, 168, 79, 0.14)",
                                color: "var(--success)",
                              }
                        }
                      >
                        {isOut ? "Stock OUT" : "Stock IN"}
                      </span>
                      {idx === 0 && (
                        <span
                          className="text-[11px] px-2 py-0.5 rounded-full font-semibold"
                          style={{
                            background:
                              "color-mix(in srgb, var(--primary) 14%, transparent)",
                            color: "var(--primary)",
                          }}
                        >
                          Baru
                        </span>
                      )}
                    </div>

                    <p
                      className="text-sm font-semibold"
                      style={{ color: "var(--foreground)" }}
                    >
                      {tx.product}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      Barcode: {tx.barcode} • {tx.scanner}
                    </p>
                  </div>

                  <div className="text-right">
                    <span
                      className="text-sm font-bold"
                      style={{
                        color: isOut ? "var(--danger)" : "var(--success)",
                      }}
                    >
                      {isOut ? `-${tx.quantity} pcs` : `+${tx.quantity} pcs`}
                    </span>
                    <p
                      className="text-[11px] mt-0.5"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      Stok: {tx.prevStock} → {tx.currentStock}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}