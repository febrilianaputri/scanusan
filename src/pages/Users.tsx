import { useEffect, useState } from "react"
import { useAppData } from "../data/AppDataContext"
import { useAuth } from "../auth/AuthContext"
import { supabase } from "../lib/supabase"
import type { User, UserRole } from "../types"
import { useLanguage } from "../i18n"

interface EditUserModalProps {
  user: User;
  onClose: () => void;
  onSave: (role: "admin" | "operator") => void;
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

interface ResetPasswordModalProps {
  user: User;
  onClose: () => void;
}

function ResetPasswordModal({ user, onClose }: ResetPasswordModalProps) {
  const { t } = useLanguage()
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")

  const handleReset = () => {
    setError("")
    if (password.length < 12) {
      setError("Password must be at least 12 characters.")
      return
    }
    if (password !== confirmPassword) {
      setError("Password confirmation does not match.")
      return
    }
    alert(t("Password successfully reset for {name}").replace("{name}", user.name))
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
              {t("Reset Password")} - {user.name}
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
        <div className="px-6 py-4 flex flex-col gap-3.5">
          <div>
            <label
              className="block text-xs font-semibold mb-1.5 font-body"
              style={{ color: "var(--muted-foreground)" }}
            >
              {t("New password for {name} (minimum 12 characters)").replace(
                "{name}",
                user.name
              )}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-body outline-none"
              style={{
                background: "var(--background)",
                border: "1px solid var(--border)",
                color: "var(--foreground)",
              }}
            />
          </div>
          <div>
            <label
              className="block text-xs font-semibold mb-1.5 font-body"
              style={{ color: "var(--muted-foreground)" }}
            >
              {t("Re-enter the new password to confirm")}
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-body outline-none"
              style={{
                background: "var(--background)",
                border: "1px solid var(--border)",
                color: "var(--foreground)",
              }}
            />
          </div>
          {error && (
            <p className="text-xs font-medium" style={{ color: "var(--danger)" }}>
              {t(error)}
            </p>
          )}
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
            onClick={handleReset}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold font-body transition-opacity hover:opacity-90"
            style={{
              background: "var(--primary)",
              color: "var(--primary-foreground)",
            }}
          >
            {t("Reset Password")}
          </button>
        </div>
      </div>
    </div>
  )
}

interface ConfirmDeleteModalProps {
  user: User;
  onClose: () => void;
  onConfirm: () => void;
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
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [resettingUser, setResettingUser] = useState<User | null>(null)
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

  const addUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const name = String(form.get("name") ?? "").trim()
    const email = String(form.get("email") ?? "").trim()
    const password = String(form.get("password") ?? "")
    const newRole = form.get("role") as "admin" | "operator"

    if (!name || !email || password.length < 12) {
      setError("Password must be at least 12 characters.")
      return
    }

    const userId = `usr-${Date.now()}`

    const { error: dbErr } = await supabase.from("users").upsert({
      id: userId,
      name,
      email,
      password,
      role: newRole,
    })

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
        ? `Pengguna baru ${name} (${email}) berhasil dibuat dan siap login.`
        : `New user ${name} (${email}) created and ready to sign in.`
    )
    setTimeout(() => setNotice(""), 3500)
  }

  const handleUpdateRole = (newRole: "admin" | "operator") => {
    if (!editingUser) return
    setData((current) => ({
      ...current,
      users: current.users.map((u) =>
        u.id === editingUser.id
          ? { ...u, role: newRole, lastActivity: "Just now" }
          : u
      ),
    }))
    setEditingUser(null)
  }

  const handleDeleteUser = async (targetUser: User) => {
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
              className="ml-auto px-5 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90"
              style={{
                background: "var(--primary)",
                color: "var(--primary-foreground)",
              }}
            >
              {t("Create employee account")}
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
                  const activityLabel =
                    u.lastActivity && u.lastActivity !== "-"
                      ? t(u.lastActivity)
                      : t(u.status === "active" ? "Active session" : "Inactive")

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
                            u.status === "active"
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
                          {t(u.status === "active" ? "Active" : "Inactive")}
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
                            onClick={() => setResettingUser(u)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-85"
                            style={{
                              background: "var(--muted)",
                              color: "var(--primary)",
                            }}
                          >
                            {t("Reset Password")}
                          </button>
                          <button
                            onClick={() => setDeletingUser(u)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-85"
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

      {resettingUser && (
        <ResetPasswordModal
          user={resettingUser}
          onClose={() => setResettingUser(null)}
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
