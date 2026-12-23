import { useEffect, useState } from "react"

import type { Theme, Page, AuthPage, AuthUser } from "./types"

import { AuthProvider, useAuth } from "./auth/AuthContext"

import Sidebar from "./components/Sidebar"

import Topbar from "./components/Topbar"

import Dashboard from "./pages/Dashboard"

import Inventory from "./pages/Inventory"

import Transactions from "./pages/Transactions"

import ScanActivity from "./pages/ScanActivity"

import Reports from "./pages/Reports"

import Users from "./pages/Users"

import Settings from "./pages/Settings"

import Profile from "./pages/Profile"

import AccountSettings from "./pages/AccountSettings"

import Login from "./pages/auth/Login"

import ForgotPassword from "./pages/auth/ForgotPassword"

import { AppDataProvider, useAppData } from "./data/AppDataContext"

import { clearLegacyBrowserData } from "./lib/legacy-inventory"
import { LanguageProvider, useLanguage } from "./i18n"

const adminPages: Page[] = ["reports", "users", "settings"]

export default function App() {
  const [theme, setTheme] = useState<Theme>(() =>
    localStorage.getItem("kami-inventory-theme") === "dark" ? "dark" : "light",
  )

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark")

    try {
      localStorage.setItem("kami-inventory-theme", theme)
    } catch {}
  }, [theme])

  useEffect(() => {
    clearLegacyBrowserData()
  }, [])

  const toggleTheme = () =>
    setTheme((current) => (current === "light" ? "dark" : "light"))

  return (
    <LanguageProvider>
      <AuthProvider>
        <Application
          theme={theme}
          setTheme={setTheme}
          toggleTheme={toggleTheme}
        />
      </AuthProvider>
    </LanguageProvider>
  )
}

function Application({
  theme,
  setTheme,
  toggleTheme,
}: {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}) {
  const { t } = useLanguage()
  const {
    user,
    checkingSession,
    connectionError,
    login,
    logout,
    updateProfile,
  } = useAuth()

  const [authPage, setAuthPage] = useState<AuthPage>("login")
  const [authError, setAuthError] = useState("")

  if (checkingSession) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background: "var(--background)",
          color: "var(--muted-foreground)",
        }}
      >
        {t("Memeriksa sesi aman...")}
      </div>
    )
  }

  if (!user) {
    const authProps = {
      theme,
      onThemeToggle: toggleTheme,
      onNavigate: setAuthPage,
    }

    return (
      <div style={{ background: "var(--background)", minHeight: "100vh" }}>
        {(authError || connectionError) && (
          <p
            role="alert"
            className="fixed top-3 left-1/2 -translate-x-1/2 z-50 rounded-lg p-3 text-sm"
            style={{ color: "var(--danger)", background: "var(--card)" }}
          >
            {authError || connectionError}
          </p>
        )}
        {authPage === "login" ? (
          <Login {...authProps} onLogin={login} />
        ) : (
          <ForgotPassword {...authProps} />
        )}
      </div>
    )
  }

  const handleLogout = async () => {
    setAuthError("")

    try {
      await logout()
    } catch (error) {
      console.error("Logout failed:", error)

      setAuthError(
        "Sign out failed. A server connection is required to end the session.",
      )
    }
  }

  return (
    <AppDataProvider>
      <AuthenticatedApplication
        user={user}
        theme={theme}
        setTheme={setTheme}
        toggleTheme={toggleTheme}
        onLogout={handleLogout}
        onProfileUpdate={updateProfile}
        authError={authError || connectionError || ""}
      />
    </AppDataProvider>
  )
}

function AuthenticatedApplication({
  user,
  theme,
  setTheme,
  toggleTheme,
  onLogout,
  onProfileUpdate,
  authError,
}: {
  user: AuthUser
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  onLogout: () => void
  onProfileUpdate: (
    profile: Pick<AuthUser, "name" | "phone" | "position" | "department">,
  ) => Promise<void>
  authError: string
}) {
  const { t } = useLanguage()
  const { error: dataError, loading: dataLoading } = useAppData()

  const [page, setPage] = useState<Page>("dashboard")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notice, setNotice] = useState("")

  useEffect(() => {
    if (user.role !== "admin" && adminPages.includes(page)) setPage("dashboard")
  }, [user.role, page])

  const navigate = (nextPage: Page) => {
    if (
      nextPage === ("iot-scanner" as Page) ||
      nextPage === ("stock-transaction" as Page) ||
      nextPage === ("suppliers" as Page)
    ) {
      setNotice("")
      setPage("dashboard")
      return
    }

    if (adminPages.includes(nextPage) && user.role !== "admin") {
      setNotice("403 — You do not have permission to open this page.")
      setPage("dashboard")
      return
    }

    setNotice("")
    setPage(nextPage)
  }

  const renderPage = () => {
    if (adminPages.includes(page) && user.role !== "admin") return <Dashboard />

    switch (page) {
      case "dashboard":
        return <Dashboard />

      case "inventory":
        return <Inventory />

      case "transactions":
        return <Transactions />

      case "scan-activity":
        return <ScanActivity />

      case "reports":
        return <Reports />

      case "users":
        return <Users role={user.role} />

      case "settings":
        return <Settings theme={theme} onThemeChange={setTheme} />

      case "profile":
        return <Profile user={user} onUpdate={onProfileUpdate} />

      case "account-settings":
        return (
          <AccountSettings
            user={user}
            theme={theme}
            onThemeChange={setTheme}
            onUpdate={onProfileUpdate}
          />
        )

      default:
        return <Dashboard />
    }
  }

  const activeBanner = notice || authError || (page !== "users" ? dataError : "")

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden"
      style={{ background: "var(--background)", color: "var(--foreground)" }}
    >
      <Sidebar
        currentPage={page}
        onNavigate={navigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        role={user.role}
      />

      <div className="flex flex-col min-h-screen transition-all lg:pl-60">
        <Topbar
          theme={theme}
          onThemeToggle={toggleTheme}
          currentPage={page}
          onMenuToggle={() => setSidebarOpen(true)}
          user={user}
          onNavigate={navigate}
          onLogout={onLogout}
        />

        <main className="flex-1 pt-[70px]">
          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {activeBanner && (
              <div
                role="alert"
                className="mb-4 rounded-xl px-4 py-3 text-sm"
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  color: "var(--danger)",
                }}
              >
                {t(activeBanner)}
              </div>
            )}
            {dataLoading ? (
              <p
                className="text-sm"
                style={{ color: "var(--muted-foreground)" }}
              >
                {t("Memuat data dari server...")}
              </p>
            ) : (
              renderPage()
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
