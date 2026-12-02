import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"
import type { Dispatch, ReactNode, SetStateAction } from "react"
import { supabase } from "../lib/supabase"
import { useAuth } from "../auth/AuthContext"
import type { Product, Supplier, Transaction, User } from "../types"

export interface IoTScanner {
  id: string
  name: string
  version: string
  status: "online" | "offline"
  wifiSignal: string
  lastScan: string
  totalScans: number
  ipAddress: string
  uptime: string
  lastSeen: string
}

interface AppData {
  products: Product[]
  transactions: Transaction[]
  suppliers: Supplier[]
  users: User[]
  scanners: IoTScanner[]
}

interface AppDataContextValue {
  data: AppData
  setData: Dispatch<SetStateAction<AppData>>
  refreshUsers: () => Promise<void>
  replaceUsers: (users: User[]) => void
  loading: boolean
  error: string | null
}

const emptyData: AppData = {
  products: [],
  transactions: [],
  suppliers: [],
  users: [],
  scanners: [],
}

const AppDataContext = createContext<AppDataContextValue | null>(null)

function computeProductStatus(
  stock: number,
  minStock: number,
  rawStatus?: unknown
): Product["status"] {
  if (rawStatus === "good" || rawStatus === "low" || rawStatus === "out") {
    return rawStatus
  }
  if (stock <= 0) return "out"
  if (stock <= minStock) return "low"
  return "good"
}

function resolveSupplierId(
  rawSupplier: unknown,
  suppliers: Supplier[]
): string | null {
  const val = String(rawSupplier ?? "").trim()
  if (!val) return null

  const byId = suppliers.find((s) => String(s.id) === val)
  if (byId) return String(byId.id)

  const byName = suppliers.find(
    (s) => s.name.trim().toLowerCase() === val.toLowerCase()
  )
  if (byName) return String(byName.id)

  return null
}

function resolveSupplierName(
  row: Record<string, unknown>,
  suppliers: Supplier[]
): string {
  const joinedSupplier = row.suppliers as
    | { id?: string; name?: string }
    | Array<{ id?: string; name?: string }>
    | null
    | undefined

  if (Array.isArray(joinedSupplier) && joinedSupplier[0]?.name) {
    return String(joinedSupplier[0].name)
  }
  if (
    joinedSupplier &&
    !Array.isArray(joinedSupplier) &&
    joinedSupplier.name
  ) {
    return String(joinedSupplier.name)
  }

  const supplierId = String(row.supplier_id ?? row.supplierId ?? "").trim()
  if (supplierId) {
    const matched = suppliers.find((s) => String(s.id) === supplierId)
    if (matched) return matched.name
  }

  return row.supplier ? String(row.supplier) : ""
}

// --- HELPER MAPPING PRODUCT ---
function mapProductFromDb(
  row: Record<string, unknown>,
  suppliers: Supplier[] = []
): Product {
  const stockVal = Number(
    row.current_stock ?? row.currentStock ?? row.stock ?? 0
  )
  const minStockVal = Number(row.min_stock ?? row.minStock ?? 5)

  return {
    id: String(row.id ?? ""),
    name: String(row.name ?? ""),
    barcode: String(row.barcode ?? row.sku ?? row.id ?? ""),
    category: row.category ? String(row.category) : "",
    currentStock: stockVal,
    unit: row.unit ? String(row.unit) : "pcs",
    minStock: minStockVal,
    status: computeProductStatus(stockVal, minStockVal, row.status),
    location: row.location ? String(row.location) : "",
    supplier: resolveSupplierName(row, suppliers),
  }
}

function mapProductToDb(item: Product, suppliers: Supplier[] = []) {
  const p = item as unknown as Record<string, unknown>
  const stockVal = Number(item.currentStock ?? p.stock ?? 0)
  const minStockVal = Number(item.minStock ?? p.min_stock ?? 5)
  const codeValue = String(
    item.barcode || p.sku || item.id || "BARCODE-UNKNOWN"
  ).trim()
  const locationValue = String(item.location ?? p.location ?? "").trim()
  const supplierInput =
    item.supplier ?? p.supplier_id ?? p.supplierId ?? p.supplier ?? ""

  return {
    id: String(item.id),
    sku: codeValue,
    name: String(item.name || "Produk Tanpa Nama"),
    category: item.category ? String(item.category) : null,
    stock: stockVal,
    min_stock: minStockVal,
    unit: item.unit ? String(item.unit) : "pcs",
    location: locationValue ? locationValue : null,
    supplier_id: resolveSupplierId(supplierInput, suppliers),
    updated_at: new Date().toISOString(),
  }
}

function findMatchingProduct(
  row: Record<string, unknown>,
  products: Product[]
): Product | undefined {
  const productId = String(row.product_id ?? row.productId ?? "").trim()
  if (productId) {
    const byId = products.find((p) => String(p.id) === productId)
    if (byId) return byId
  }

  const code = String(row.barcode ?? row.sku ?? "")
    .trim()
    .toLowerCase()
  if (!code) return undefined

  return products.find((p) => {
    const rec = p as unknown as Record<string, unknown>
    const candidates = [p.barcode, rec.sku, p.id]
      .map((v) => String(v ?? "").trim().toLowerCase())
      .filter(Boolean)
    return candidates.includes(code)
  })
}

// --- HELPER MAPPING & ENRICH TRANSACTIONS WITH INVENTORY STOCK ---
function enrichTransactionsWithProducts(
  rows: Record<string, unknown>[],
  products: Product[]
): Transaction[] {
  const runningStockByProductId = new Map<string, number>()
  for (const p of products) {
    runningStockByProductId.set(String(p.id), Number(p.currentStock ?? 0))
  }

  return rows.map((row) => {
    const createdAtVal = String(
      row.created_at ?? row.createdAt ?? new Date().toISOString()
    )
    const timeVal = row.time
      ? String(row.time)
      : new Date(createdAtVal).toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })

    const matchedProduct = findMatchingProduct(row, products)
    const barcodeVal = String(row.barcode ?? matchedProduct?.barcode ?? "").trim()
    const productNameVal = String(
      matchedProduct?.name ??
        row.product ??
        row.product_name ??
        row.productName ??
        barcodeVal ??
        "-"
    )
    const txType: "in" | "out" =
      (row.tx_type ?? row.type ?? "in") === "out" ? "out" : "in"
    const qty = Math.abs(Number(row.quantity ?? 0))

    let prevStock = Number(row.prev_stock ?? row.prevStock ?? 0)
    let currentStock = Number(row.current_stock ?? row.currentStock ?? 0)

    if (matchedProduct) {
      const pid = String(matchedProduct.id)
      const afterTx =
        runningStockByProductId.get(pid) ?? Number(matchedProduct.currentStock ?? 0)
      const beforeTx = txType === "in" ? afterTx - qty : afterTx + qty

      currentStock = afterTx
      prevStock = beforeTx
      runningStockByProductId.set(pid, beforeTx)
    }

    return {
      id: String(row.id ?? ""),
      time: timeVal,
      createdAt: createdAtVal,
      barcode: barcodeVal,
      product: productNameVal,
      type: txType,
      quantity: qty,
      prevStock,
      currentStock,
      scanner: String(
        row.scanner ?? row.scanner_id ?? row.scannerId ?? "Scanner-01"
      ),
      user: String(row.user ?? row.user_name ?? row.userName ?? "Admin"),
    }
  })
}

function mapTransactionToDb(tx: Transaction) {
  const t = tx as unknown as Record<string, unknown>
  const createdAtVal = String(
    tx.createdAt ?? t.created_at ?? new Date().toISOString()
  )

  return {
    ...(tx.id ? { id: String(tx.id) } : {}),
    barcode: String(tx.barcode ?? ""),
    product_id: t.productId ? String(t.productId) : null,
    tx_type: tx.type === "out" ? "out" : "in",
    quantity: Number(tx.quantity ?? 0),
    scanner_id: String(tx.scanner ?? t.scanner_id ?? "Scanner-01"),
    source: t.source ? String(t.source) : "web",
    created_at: createdAtVal,
  }
}

// --- HELPER MAPPING SCANNER + SINKRON TRANSAKSI ---
function buildScannersFromDb(
  rows: Record<string, unknown>[],
  transactions: Transaction[]
): IoTScanner[] {
  const txByScanner = new Map<string, Transaction[]>()
  for (const tx of transactions) {
    const key = String(tx.scanner || "Scanner-01").trim()
    const list = txByScanner.get(key) ?? []
    list.push(tx)
    txByScanner.set(key, list)
  }

  return rows.map((row, idx) => {
    const id = String(row.id ?? row.scanner_id ?? `Scanner-0${idx + 1}`)
    const name = String(row.name ?? id)
    const version = String(row.firmware_version ?? row.version ?? "v1.0.0")
    const rawStatus = String(row.status ?? "offline").toLowerCase()
    const status: "online" | "offline" =
      rawStatus === "online" || rawStatus === "active" ? "online" : "offline"

    const scannerTxs = txByScanner.get(id) ?? txByScanner.get(name) ?? []
    const latestTx = scannerTxs[0]

    const latestTxTime = latestTx?.createdAt
      ? new Date(latestTx.createdAt).toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      : "-"

    const dbLastScan = row.last_scan ?? row.lastScan ?? row.last_seen
    const lastScan = latestTx
      ? latestTxTime
      : dbLastScan
      ? String(dbLastScan)
      : "-"

    const dbTotal = Number(row.total_scans ?? row.totalScans ?? 0)
    const totalScans = scannerTxs.length > 0 ? scannerTxs.length : dbTotal

    const wifiRaw =
      row.wifi_signal ?? row.wifiSignal ?? row.rssi ?? row.signal ?? ""
    const wifiSignal =
      String(wifiRaw).trim() !== ""
        ? String(wifiRaw)
        : status === "online"
        ? "Terhubung"
        : "-"

    const ipRaw = row.ip_address ?? row.ipAddress ?? row.ip ?? ""
    const ipAddress = String(ipRaw).trim() !== "" ? String(ipRaw) : "-"

    const uptimeRaw = row.uptime ?? row.active_time ?? ""
    const uptime = String(uptimeRaw).trim() !== "" ? String(uptimeRaw) : "-"

    const lastSeenRaw = row.last_seen ?? row.lastSeen ?? row.updated_at ?? ""
    const lastSeen =
      String(lastSeenRaw).trim() !== ""
        ? new Date(String(lastSeenRaw)).toLocaleString("id-ID")
        : "Belum ada aktivitas"

    return {
      id,
      name,
      version,
      status,
      wifiSignal,
      lastScan,
      totalScans,
      ipAddress,
      uptime,
      lastSeen,
    }
  })
}

// --- HELPER MAPPING SUPPLIER ---
function mapSupplierFromDb(row: Record<string, unknown>): Supplier {
  return {
    id: String(row.id ?? ""),
    name: String(row.name ?? ""),
    contact: row.contact ? String(row.contact) : "",
    products: Number(row.products ?? row.total_products ?? 0),
    lastTransaction: String(
      row.last_transaction ?? row.lastTransaction ?? "-"
    ),
    status: row.status === "inactive" ? "inactive" : "active",
  }
}

function mapSupplierToDb(item: Supplier) {
  const s = item as unknown as Record<string, unknown>
  return {
    id: String(item.id),
    name: String(item.name ?? ""),
    contact: item.contact ? String(item.contact) : null,
    address: s.address ? String(s.address) : null,
  }
}

// --- HELPER MAPPING USER ---
function mapUserFromDb(row: Record<string, unknown>): User {
  const rawRole = String(row.role ?? "admin").toLowerCase()
  return {
    id: String(row.id ?? ""),
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    role: rawRole === "operator" ? "operator" : "admin",
    status: row.status === "inactive" ? "inactive" : "active",
    lastActivity: String(row.last_activity ?? row.lastActivity ?? "-"),
  }
}

function mapUserToDb(item: User) {
  return {
    id: String(item.id),
    name: String(item.name ?? ""),
    email: String(item.email ?? ""),
    role: item.role === "operator" ? "operator" : "admin",
  }
}

// --- PROVIDER ---
export function AppDataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [data, setDataState] = useState<AppData>(emptyData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const latestData = useRef(data)

  const isAdmin = String(user?.role ?? "").toLowerCase() === "admin"

  const fetchAllData = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true)

    try {
      const [productsRes, transactionsRes, suppliersRes, scannersRes] =
        await Promise.all([
          supabase
            .from("products")
            .select("*, suppliers(id, name)")
            .order("name", { ascending: true }),
          supabase
            .from("transactions")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase.from("suppliers").select("*").order("name", { ascending: true }),
          supabase.from("scanners").select("*").order("id", { ascending: true }),
        ])

      if (productsRes.error) throw productsRes.error
      if (transactionsRes.error) throw transactionsRes.error

      const mappedSuppliers: Supplier[] = suppliersRes.error
        ? latestData.current.suppliers
        : (suppliersRes.data ?? []).map((row) =>
            mapSupplierFromDb(row as Record<string, unknown>)
          )

      const mappedProducts: Product[] = (productsRes.data ?? []).map((row) =>
        mapProductFromDb(row as Record<string, unknown>, mappedSuppliers)
      )

      const enrichedTransactions = enrichTransactionsWithProducts(
        (transactionsRes.data ?? []) as Record<string, unknown>[],
        mappedProducts
      )

      const mappedScanners: IoTScanner[] = scannersRes.error
        ? latestData.current.scanners
        : buildScannersFromDb(
            (scannersRes.data ?? []) as Record<string, unknown>[],
            enrichedTransactions
          )

      const nextData: AppData = {
        products: mappedProducts,
        transactions: enrichedTransactions,
        suppliers: mappedSuppliers,
        users: latestData.current.users,
        scanners: mappedScanners,
      }

      latestData.current = nextData
      setDataState(nextData)
      setError(null)
    } catch (err) {
      console.error("Supabase fetch error:", err)
      setError("Gagal terhubung ke database Supabase.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAllData(true)

    const channel = supabase
      .channel("kami-inventory-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        () => {
          fetchAllData(false)
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "transactions" },
        () => {
          fetchAllData(false)
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "suppliers" },
        () => {
          fetchAllData(false)
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "scanners" },
        () => {
          fetchAllData(false)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchAllData])

  const refreshUsers = useCallback(async () => {
    if (!isAdmin) return

    try {
      const { data: userRows, error: userError } = await supabase
        .from("users")
        .select("*")

      if (userError) throw userError

      let userList = (userRows ?? []).map((row) =>
        mapUserFromDb(row as Record<string, unknown>)
      )

      if (user && user.email) {
        const currentUserExists = userList.some(
          (u) =>
            u.id === String(user.id) ||
            u.email.trim().toLowerCase() === user.email.trim().toLowerCase()
        )

        if (!currentUserExists) {
          const adminUser: User = {
            id: String(user.id || `usr-admin-${Date.now()}`),
            name: user.name || "Administrator",
            email: user.email,
            role:
              String(user.role).toLowerCase() === "operator"
                ? "operator"
                : "admin",
            status: "active",
            lastActivity: "Active session",
          }

          const { error: insertErr } = await supabase.from("users").upsert({
            id: adminUser.id,
            name: adminUser.name,
            email: adminUser.email,
            role: adminUser.role,
          })

          if (!insertErr) {
            userList = [adminUser, ...userList]
          }
        }
      }

      const nextData = { ...latestData.current, users: userList }
      latestData.current = nextData
      setDataState(nextData)
    } catch (err) {
      console.error("Error fetching/syncing users with Supabase:", err)
    }
  }, [isAdmin, user])

  useEffect(() => {
    if (isAdmin) {
      refreshUsers()
    }
  }, [isAdmin, refreshUsers])

  const setData: Dispatch<SetStateAction<AppData>> = useCallback(
    async (action) => {
      const prevData = latestData.current
      const nextData =
        typeof action === "function" ? action(prevData) : action

      const validBarcodes = new Set(
        nextData.products
          .map((p) => String(p.barcode ?? "").trim().toLowerCase())
          .filter(Boolean)
      )

      const filteredTransactions = nextData.transactions.filter((tx) => {
        const code = String(tx.barcode ?? "").trim().toLowerCase()
        if (!code || validBarcodes.size === 0) return true
        return validBarcodes.has(code)
      })

      const validSupplierNames = new Set(
        nextData.suppliers.map((s) => s.name.trim().toLowerCase())
      )
      const cleanedProducts = nextData.products.map((p) => {
        const supName = String(p.supplier ?? "").trim().toLowerCase()
        if (supName && !validSupplierNames.has(supName)) {
          return { ...p, supplier: "" }
        }
        return p
      })

      const finalData: AppData = {
        ...nextData,
        products: cleanedProducts,
        transactions: filteredTransactions,
      }

      latestData.current = finalData
      setDataState(finalData)

      try {
        const nextProductIds = new Set(finalData.products.map((p) => p.id))
        const removedProductIds = prevData.products
          .filter((p) => !nextProductIds.has(p.id))
          .map((p) => p.id)

        if (removedProductIds.length > 0) {
          const { error: delProdErr } = await supabase
            .from("products")
            .delete()
            .in("id", removedProductIds)
          if (delProdErr) throw delProdErr
        }

        const nextTxIds = new Set(finalData.transactions.map((t) => t.id))
        const removedTxIds = prevData.transactions
          .filter((t) => !nextTxIds.has(t.id) && Boolean(t.id))
          .map((t) => t.id)

        if (removedTxIds.length > 0) {
          const { error: delTxErr } = await supabase
            .from("transactions")
            .delete()
            .in("id", removedTxIds)
          if (delTxErr) throw delTxErr
        }

        const nextSupplierIds = new Set(finalData.suppliers.map((s) => s.id))
        const removedSupplierIds = prevData.suppliers
          .filter((s) => !nextSupplierIds.has(s.id) && Boolean(s.id))
          .map((s) => s.id)

        if (removedSupplierIds.length > 0) {
          const { error: delSupErr } = await supabase
            .from("suppliers")
            .delete()
            .in("id", removedSupplierIds)
          if (delSupErr) throw delSupErr
        }

        const nextUserIds = new Set(finalData.users.map((u) => u.id))
        const removedUserIds = prevData.users
          .filter((u) => !nextUserIds.has(u.id) && Boolean(u.id))
          .map((u) => u.id)

        if (removedUserIds.length > 0) {
          const { error: delUserErr } = await supabase
            .from("users")
            .delete()
            .in("id", removedUserIds)
          if (delUserErr) throw delUserErr
        }

        if (finalData.suppliers.length > 0) {
          const { error: supErr } = await supabase
            .from("suppliers")
            .upsert(finalData.suppliers.map(mapSupplierToDb), {
              onConflict: "id",
            })
          if (supErr && supErr.code !== "42P01") throw supErr
        }

        if (finalData.products.length > 0) {
          const { error: prodErr } = await supabase
            .from("products")
            .upsert(
              finalData.products.map((item) =>
                mapProductToDb(item, finalData.suppliers)
              ),
              { onConflict: "id" }
            )
          if (prodErr) throw prodErr
        }

        if (finalData.transactions.length > 0) {
          const { error: txErr } = await supabase
            .from("transactions")
            .upsert(finalData.transactions.map(mapTransactionToDb), {
              onConflict: "id",
            })
          if (txErr) throw txErr
        }

        if (finalData.users.length > 0) {
          const { error: usrErr } = await supabase
            .from("users")
            .upsert(finalData.users.map(mapUserToDb), {
              onConflict: "id",
            })
          if (usrErr && usrErr.code !== "42P01") throw usrErr
        }

        setError(null)
      } catch (saveError) {
        console.error("Unable to save data to Supabase:", saveError)
        setError("Perubahan gagal disimpan ke database Supabase.")
      }
    },
    []
  )

  const replaceUsers = useCallback((users: User[]) => {
    const nextData = { ...latestData.current, users }
    latestData.current = nextData
    setDataState(nextData)
  }, [])

  return (
    <AppDataContext.Provider
      value={{ data, setData, refreshUsers, replaceUsers, loading, error }}
    >
      {children}
    </AppDataContext.Provider>
  )
}

export function useAppData() {
  const context = useContext(AppDataContext)
  if (!context)
    throw new Error("useAppData must be used inside AppDataProvider")
  return context
}