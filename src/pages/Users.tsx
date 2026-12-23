import { useEffect, useState } from "react"
import { createClient } from "@supabase/supabase-js"
import { useAppData } from "../data/AppDataContext"
import { useAuth } from "../auth/AuthContext"
import { supabase } from "../lib/supabase"
import type { User, UserRole } from "../types"
import { useLanguage } from "../i18n"

const supabaseUrl = String(import.meta.env.VITE_SUPABASE_URL || "")
const supabaseAnonKey = String(
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    ""
)

const signUpClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
})

interface EditUserModalProps {
  user: User
  onClose: () => void
  onSave: (role: "admin" | "operator") => void
}

function EditUserModal({ user, onClose, onSave }: EditUserModalProps) {
  const { t } = useLanguage()
  const [role, setRole] = useState<"admin" | "operator">(user.role)

  const handleSave = () => {
    onSave(role)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-[2px]"
      style={{ background: "rgba(15, 23, 42, 0.55)" }}
    >
      <div
        className="rounded-2xl w-full max-w-md overflow-hidden shadow-xl"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <div>
            <h2
              className="font-display font-semibold text-base"
              style={{ color: "var(--foreground)" }}
            >
              {t("Edit")} - {user.name}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
              {user.email}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-opacity hover:opacity-80"
            style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
          >
            ✕
          </button>
        </div>
        <div className="px-6 py-5 flex flex-col gap-3">
          <div>
            <label
              className="block text-xs font-semibold mb-1.5 font-body"
              style={{ color: "var(--muted-foreground)" }}
            >
              {t("Role")}
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "admin" | "operator")}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-body outline-none"
              style={{
                background: "var(--background)",
                border: "1px solid var(--border)",
                color: "var(--foreground)",
              }}
            >
              <option value="operator">{t("Operator")}</option>
              <option value="admin">{t("Admin")}</option>
            </select>
          </div>
        </div>
        <div
          className="flex gap-3 px-6 py-4"
          style={{ borderTop: "1px solid var(--border)" }}
        >
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold font-body transition-opacity hover:opacity-85"
            style={{
              background: "var(--muted)",
              color: "var(--foreground)",
              border: "1px solid var(--border)",
            }}
          >
            {t("Cancel")}
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold font-body transition-opacity hover:opacity-90"
            style={{
              background: "var(--primary)",
              color: "var(--primary-foreground)",
            }}
          >
            {t("Save Changes")}
          </button>
        </div>
      </div>
    </div>
  )
}

interface ConfirmDeleteModalProps {
  user: User
  onClose: () => void
  onConfirm: () => void
}

function ConfirmDeleteModal({
  user,
  onClose,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const { t } = useLanguage()

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-[2px]"
      style={{ background: "rgba(15, 23, 42, 0.55)" }}
    >
      <div
        className="rounded-2xl w-full max-w-md overflow-hidden shadow-xl"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
              style={{
                background: "rgba(217, 83, 79, 0.14)",
                color: "var(--danger)",
              }}
            >
              🗑
            </span>
            <h2
              className="font-display font-semibold text-base"
              style={{ color: "var(--foreground)" }}
            >
              {t("Delete User")} — {user.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-opacity hover:opacity-80"
            style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
          >
            ✕
          </button>
        </div>
        <div className="px-6 py-5">
          <p className="text-sm leading-relaxed" style={{ color: "var(--foreground)" }}>
            {t("Are you sure you want to permanently delete this user from the database?")}
          </p>
          <p className="text-xs mt-2 font-semibold" style={{ color: "var(--foreground)" }}>
            {user.name} ({user.email} • {t(user.role === "admin" ? "Admin" : "Operator")})
          </p>
        </div>
        <div
          className="flex gap-3 px-6 py-4"
          style={{ borderTop: "1px solid var(--border)" }}
        >
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold font-body transition-opacity hover:opacity-85"
            style={{
              background: "var(--muted)",
              color: "var(--foreground)",
              border: "1px solid var(--border)",
            }}
          >
            {t("Cancel")}
          </button>
          <button
            onClick={() => {
              onConfirm()
              onClose()
            }}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold font-body text-white transition-opacity hover:opacity-90"
            style={{ background: "var(--danger)" }}
          >
            {t("Delete Permanently")}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Users({ role }: { role: UserRole }) {
  const { t, language } = useLanguage()
  const { data, setData, refreshUsers, loading } = useAppData()
  const { user: authUser } = useAuth()

  const [showAddForm, setShowAddForm] = useState(false)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [deletingUser, setDeletingUser] = useState<User | null>(null)

  const normalizedRole = String(role || authUser?.role || "").toLowerCase()

  useEffect(() => {
    if (normalizedRole === "admin") {
      refreshUsers()
    }
  }, [normalizedRole, refreshUsers])

  if (normalizedRole !== "admin") {
    return (
      <div
        role="alert"
        className="rounded-xl p-4 text-sm"
        style={{ background: "var(--card)", color: "var(--danger)" }}
      >
        {t("403 — You do not have permission to manage users.")}
      </div>
    )
  }

  const totalCount = data.users.length
  const adminCount = data.users.filter((u) => u.role === "admin").length
  const operatorCount = data.users.filter((u) => u.role === "operator").length
  const activeCount = data.users.filter((u) => u.status === "active").length

  const isCurrentUser = (target: User) =>
    target.id === authUser?.id ||
    target.email.toLowerCase() === String(authUser?.email || "").toLowerCase()

  const addUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const name = String(form.get("name") ?? "").trim()
    const email = String(form.get("email") ?? "").trim().toLowerCase()
    const password = String(form.get("password") ?? "")
    const newRole = form.get("role") as "admin" | "operator"

    if (!name || !email || password.length < 12) {
      setError("Password must be at least 12 characters.")
      return
    }

    if (!supabaseUrl || !supabaseAnonKey) {
      setError("Konfigurasi Supabase client belum lengkap.")
      return
    }

    setCreating(true)
    setError("")

    const { data: authData, error: authErr } = await signUpClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          role: newRole,
        },
      },
    })

    if (authErr) {
      console.error("Gagal mendaftarkan akun di Supabase Auth:", authErr)
      setCreating(false)
      setError(authErr.message || "The account could not be created.")
      return
    }

    const userId = authData.user?.id
    if (!userId) {
      setCreating(false)
      setError("Akun Auth dibuat tetapi ID pengguna tidak tersedia.")
      return
    }

    const { error: dbErr } = await supabase.from("users").upsert(
      {
        id: userId,
        name,
        email,
        role: newRole,
        status: "active",
      },
      { onConflict: "id" }
    )

    setCreating(false)

    if (dbErr) {
      console.error("Gagal menyimpan profil ke public.users:", dbErr)
      setError("The account could not be created.")
      return
    }

    await refreshUsers()

    formElement.reset()
    setShowAddForm(false)
    setError("")
    setNotice(
      language === "id"
        ? `Pengguna baru ${name} (${email}) terdaftar di Authentication & siap login.`
        : `New user ${name} (${email}) registered in Authentication and ready to sign in.`
    )
    setTimeout(() => setNotice(""), 3500)
  }

  const handleToggleStatus = async (targetUser: User) => {
    if (isCurrentUser(targetUser)) {
      alert(
        language === "id"
          ? "Anda tidak dapat menonaktifkan akun yang sedang digunakan."
          : "You cannot deactivate your own active account."
      )
      return
    }

    const nextStatus = targetUser.status === "active" ? "inactive" : "active"
    setTogglingId(targetUser.id)

    const { error: statusErr } = await supabase
      .from("users")
      .update({ status: nextStatus })
      .eq("id", targetUser.id)

    setTogglingId(null)

    if (statusErr) {
      console.error("Gagal mengubah status pengguna:", statusErr)
      alert(t("The server is having problems. Please try again later."))
      return
    }

    setData((current) => ({
      ...current,
      users: current.users.map((u) =>
        u.id === targetUser.id ? { ...u, status: nextStatus } : u
      ),
    }))

    setNotice(
      language === "id"
        ? nextStatus === "active"
          ? `Akun ${targetUser.name} berhasil diaktifkan kembali.`
          : `Akun ${targetUser.name} berhasil dinonaktifkan.`
        : nextStatus === "active"
        ? `${targetUser.name}'s account has been activated.`
        : `${targetUser.name}'s account has been deactivated.`
    )
    setTimeout(() => setNotice(""), 3500)
  }

  const handleUpdateRole = async (newRole: "admin" | "operator") => {
    if (!editingUser) return

    const { error: roleErr } = await supabase
      .from("users")
      .update({ role: newRole })
      .eq("id", editingUser.id)

    if (roleErr) {
      console.error("Gagal memperbarui peran pengguna:", roleErr)
      alert(t("The server is having problems. Please try again later."))
      return
    }

    setData((current) => ({
      ...current,
      users: current.users.map((u) =>
        u.id === editingUser.id ? { ...u, role: newRole } : u
      ),
    }))
    setEditingUser(null)
  }

  const handleDeleteUser = async (targetUser: User) => {
    if (isCurrentUser(targetUser)) {
      alert(
        language === "id"
          ? "Anda tidak dapat menghapus akun yang sedang digunakan."
          : "You cannot delete your own active account."
      )
      return
    }

    const { error: delErr } = await supabase
      .from("users")
      .delete()
      .eq("id", targetUser.id)

    if (delErr) {
      console.error("Gagal menghapus pengguna dari Supabase:", delErr)
      alert(t("The server is having problems. Please try again later."))
      return
    }

    setData((current) => ({
      ...current,
      users: current.users.filter((item) => item.id !== targetUser.id),
    }))

    setNotice(
      language === "id"
        ? `Pengguna ${targetUser.name} berhasil dihapus.`
        : `User ${targetUser.name} has been deleted.`
    )
    setTimeout(() => setNotice(""), 3500)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 flex-1 min-w-[260px]">
          <div
            className="rounded-xl px-3.5 py-2.5"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <p className="text-[11px] font-medium" style={{ color: "var(--muted-foreground)" }}>
              {t("User")}
            </p>
            <p className="text-base font-bold mt-0.5" style={{ color: "var(--foreground)" }}>
              {totalCount}
            </p>
          </div>
          <div
            className="rounded-xl px-3.5 py-2.5"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <p className="text-[11px] font-medium" style={{ color: "var(--muted-foreground)" }}>
              {t("Admin")}
            </p>
            <p className="text-base font-bold mt-0.5" style={{ color: "var(--primary)" }}>
              {adminCount}
            </p>
          </div>
          <div
            className="rounded-xl px-3.5 py-2.5"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <p className="text-[11px] font-medium" style={{ color: "var(--muted-foreground)" }}>
              {t("Operator")}
            </p>
            <p className="text-base font-bold mt-0.5" style={{ color: "var(--brown)" }}>
              {operatorCount}
            </p>
          </div>
          <div
            className="rounded-xl px-3.5 py-2.5"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <p className="text-[11px] font-medium" style={{ color: "var(--muted-foreground)" }}>
              {t("Active")}
            </p>
            <p className="text-base font-bold mt-0.5" style={{ color: "var(--success)" }}>
              {activeCount}
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setShowAddForm((open) => !open)
            setError("")
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold font-body shadow-sm transition-opacity hover:opacity-90"
          style={{
            background: "var(--primary)",
            color: "var(--primary-foreground)",
          }}
        >
          {showAddForm ? t("Cancel") : `+ ${t("Add User")}`}
        </button>
      </div>

      {notice && (
        <div
          className="rounded-xl px-4 py-2.5 text-xs font-medium"
          style={{
            background: "rgba(106, 168, 79, 0.12)",
            border: "1px solid rgba(106, 168, 79, 0.3)",
            color: "var(--success)",
          }}
        >
          ✓ {notice}
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={addUser}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-2xl p-5 shadow-sm"
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}
        >
          <label
            className="flex flex-col gap-1.5 text-xs font-semibold"
            style={{ color: "var(--muted-foreground)" }}
          >
            {t("Employee name")}
            <input
              name="name"
              required
              autoComplete="name"
              className="rounded-xl px-3.5 py-2.5 text-sm font-normal outline-none"
              style={{
                background: "var(--background)",
                color: "var(--foreground)",
                border: "1px solid var(--border)",
              }}
            />
          </label>
          <label
            className="flex flex-col gap-1.5 text-xs font-semibold"
            style={{ color: "var(--muted-foreground)" }}
          >
            {t("Email")}
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="rounded-xl px-3.5 py-2.5 text-sm font-normal outline-none"
              style={{
                background: "var(--background)",
                color: "var(--foreground)",
                border: "1px solid var(--border)",
              }}
            />
          </label>
          <label
            className="flex flex-col gap-1.5 text-xs font-semibold"
            style={{ color: "var(--muted-foreground)" }}
          >
            {t("Initial password (12-72 UTF-8 bytes)")}
            <input
              name="password"
              type="password"
              required
              minLength={12}
              autoComplete="new-password"
              className="rounded-xl px-3.5 py-2.5 text-sm font-normal outline-none"
              style={{
                background: "var(--background)",
                color: "var(--foreground)",
                border: "1px solid var(--border)",
              }}
            />
          </label>
          <label
            className="flex flex-col gap-1.5 text-xs font-semibold"
            style={{ color: "var(--muted-foreground)" }}
          >
            {t("Role")}
            <select
              name="role"
              defaultValue="operator"
              className="rounded-xl px-3.5 py-2.5 text-sm font-normal outline-none"
              style={{
                background: "var(--background)",
                color: "var(--foreground)",
                border: "1px solid var(--border)",
              }}
            >
              <option value="operator">{t("Operator")}</option>
              <option value="admin">{t("Admin")}</option>
            </select>
          </label>
          <div className="md:col-span-2 flex items-center justify-between gap-3 pt-1">
            {error && (
              <p role="alert" className="text-xs font-medium" style={{ color: "var(--danger)" }}>
                {t(error)}
              </p>
            )}
            <button
              type="submit"
              disabled={creating}
              className="ml-auto px-5 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{
                background: "var(--primary)",
                color: "var(--primary-foreground)",
              }}
            >
              {creating ? t("Saving...") : t("Create employee account")}
            </button>
          </div>
        </form>
      )}

      <div
        className="rounded-2xl overflow-hidden shadow-sm"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-body">
            <thead>
              <tr
                style={{
                  background: "var(--muted)",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                {["User", "Email", "Role", "Status", "Last Activity", "Actions"].map(
                  (h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3.5 text-xs font-semibold tracking-wide"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      {t(h)}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {loading && data.users.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-xs"
                    style={{ color: "var(--muted-foreground)" }}
                  >
                    {t("Loading...")}
                  </td>
                </tr>
              ) : data.users.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-xs"
                    style={{ color: "var(--muted-foreground)" }}
                  >
                    {t("No users found")}
                  </td>
                </tr>
              ) : (
                data.users.map((u) => {
                  const isActive = u.status === "active"
                  const selfAccount = isCurrentUser(u)
                  const activityLabel = isActive ? t("Registered") : "—"

                  return (
                    <tr
                      key={u.id}
                      className="transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                      style={{ borderBottom: "1px solid var(--border)" }}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                            style={{ background: "var(--primary)" }}
                          >
                            {u.name[0]?.toUpperCase() || "U"}
                          </div>
                          <span
                            className="font-semibold"
                            style={{ color: "var(--foreground)" }}
                          >
                            {u.name}
                          </span>
                        </div>
                      </td>
                      <td
                        className="px-4 py-3.5 text-xs"
                        style={{ color: "var(--muted-foreground)" }}
                      >
                        {u.email}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className="text-xs px-2.5 py-1 rounded-full font-semibold inline-flex items-center gap-1"
                          style={
                            u.role === "admin"
                              ? {
                                  background:
                                    "color-mix(in srgb, var(--primary) 14%, transparent)",
                                  color: "var(--primary)",
                                }
                              : {
                                  background: "rgba(141,110,99,0.14)",
                                  color: "var(--brown)",
                                }
                          }
                        >
                          {u.role === "admin"
                            ? `⚡ ${t("Admin")}`
                            : `👤 ${t("Operator")}`}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className="text-xs px-2.5 py-1 rounded-full font-semibold inline-block"
                          style={
                            isActive
                              ? {
                                  background: "rgba(106,168,79,0.13)",
                                  color: "var(--success)",
                                }
                              : {
                                  background: "rgba(154,143,135,0.16)",
                                  color: "var(--muted-foreground)",
                                }
                          }
                        >
                          {t(isActive ? "Active" : "Inactive")}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3.5 text-xs"
                        style={{ color: "var(--muted-foreground)" }}
                      >
                        {activityLabel}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            onClick={() => setEditingUser(u)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-85"
                            style={{
                              background: "var(--muted)",
                              color: "var(--primary)",
                            }}
                          >
                            {t("Edit")}
                          </button>
                          <button
                            onClick={() => handleToggleStatus(u)}
                            disabled={selfAccount || togglingId === u.id}
                            title={
                              selfAccount
                                ? language === "id"
                                  ? "Akun yang sedang aktif digunakan tidak dapat dinonaktifkan"
                                  : "Cannot deactivate your own active account"
                                : undefined
                            }
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-85 disabled:opacity-40 disabled:cursor-not-allowed"
                            style={
                              isActive
                                ? {
                                    background: "rgba(233,180,76,0.16)",
                                    color: "var(--warning)",
                                  }
                                : {
                                    background: "rgba(106,168,79,0.14)",
                                    color: "var(--success)",
                                  }
                            }
                          >
                            {isActive
                              ? t("Disable")
                              : language === "id"
                              ? "Aktifkan"
                              : "Activate"}
                          </button>
                          <button
                            onClick={() => setDeletingUser(u)}
                            disabled={selfAccount}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-85 disabled:opacity-40 disabled:cursor-not-allowed"
                            style={{
                              background: "rgba(217,83,79,0.11)",
                              color: "var(--danger)",
                            }}
                          >
                            {t("Delete")}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingUser && (
        <EditUserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSave={handleUpdateRole}
        />
      )}

      {deletingUser && (
        <ConfirmDeleteModal
          user={deletingUser}
          onClose={() => setDeletingUser(null)}
          onConfirm={() => handleDeleteUser(deletingUser)}
        />
      )}
    </div>
  )
}
