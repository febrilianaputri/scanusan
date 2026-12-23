import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import type { ReactNode } from "react"
import type { AuthUser } from "../types"
import { supabase } from "../lib/supabase"

const LOCAL_SESSION_KEY = "kami_inventory_session_user"

interface AuthContextValue {
  user: AuthUser | null
  checkingSession: boolean
  connectionError: string | null
  login: (email: string, password: string, remember: boolean) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (
    profile: Pick<AuthUser, "name" | "phone" | "position" | "department">,
  ) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function writeSavedSession(userData: AuthUser | null, remember: boolean) {
  localStorage.removeItem(LOCAL_SESSION_KEY)
  sessionStorage.removeItem(LOCAL_SESSION_KEY)
  if (!userData) return

  const serialized = JSON.stringify(userData)
  if (remember) {
    localStorage.setItem(LOCAL_SESSION_KEY, serialized)
  } else {
    sessionStorage.setItem(LOCAL_SESSION_KEY, serialized)
  }
}

function clearSupabaseStorage() {
  try {
    Object.keys(localStorage).forEach((key) => {
      if (
        key === LOCAL_SESSION_KEY ||
        key.startsWith("sb-") ||
        key.includes("supabase")
      ) {
        localStorage.removeItem(key)
      }
    })
    Object.keys(sessionStorage).forEach((key) => {
      if (
        key === LOCAL_SESSION_KEY ||
        key.startsWith("sb-") ||
        key.includes("supabase")
      ) {
        sessionStorage.removeItem(key)
      }
    })
  } catch {
    // abaikan jika storage diblokir
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [connectionError, setConnectionError] = useState<string | null>(null)

  const fetchUserProfile = useCallback(
    async (supabaseUser: any): Promise<AuthUser | null> => {
      const email = String(supabaseUser?.email ?? "").trim().toLowerCase()

      try {
        let { data: profileRow, error } = await supabase
          .from("users")
          .select("id, name, email, role, status")
          .eq("id", String(supabaseUser.id))
          .maybeSingle()

        if (!profileRow && !error && email) {
          const byEmail = await supabase
            .from("users")
            .select("id, name, email, role, status")
            .ilike("email", email)
            .maybeSingle()
          profileRow = byEmail.data
          error = byEmail.error
        }

        if (error) {
          console.error("Error fetching user profile:", error)
          setConnectionError("Gagal memverifikasi profil pengguna.")
          return null
        }

        if (profileRow) {
          if (String(profileRow.status ?? "active").toLowerCase() === "inactive") {
            await supabase.auth.signOut()
            setConnectionError("Akun Anda dinonaktifkan. Hubungi administrator.")
            return null
          }

          return {
            id: String(profileRow.id || supabaseUser.id),
            email: supabaseUser.email || profileRow.email || "",
            name: profileRow.name || supabaseUser.user_metadata?.name || "User",
            role:
              String(profileRow.role).toLowerCase() === "operator"
                ? "operator"
                : "admin",
            phone: "",
            position: "",
            department: "",
          }
        }

        const fallbackRole = supabaseUser.user_metadata?.role || "operator"
        const defaultUser: AuthUser = {
          id: supabaseUser.id,
          email: supabaseUser.email || "",
          name: supabaseUser.user_metadata?.name || "User",
          role:
            String(fallbackRole).toLowerCase() === "operator"
              ? "operator"
              : "admin",
          phone: "",
          position: "",
          department: "",
        }

        await supabase.from("users").upsert(
          {
            id: defaultUser.id,
            name: defaultUser.name,
            email: defaultUser.email,
            role: defaultUser.role,
            status: "active",
          },
          { onConflict: "id" },
        )

        return defaultUser
      } catch (err) {
        console.error("Error fetching user profile:", err)
        setConnectionError("Gagal terhubung ke layanan autentikasi.")
        return null
      }
    },
    [],
  )

  useEffect(() => {
    let active = true

    const syncSession = async (session: any) => {
      if (!active) return

      if (session?.user) {
        const userData = await fetchUserProfile(session.user)
        if (!active) return

        if (!userData) {
          writeSavedSession(null, false)
          setUser(null)
        } else {
          setConnectionError(null)
          setUser(userData)
          writeSavedSession(userData, true)
        }
      } else {
        writeSavedSession(null, false)
        setUser(null)
      }

      setCheckingSession(false)
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      void syncSession(session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void syncSession(session)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [fetchUserProfile])

  const login = useCallback(
    async (email: string, password: string, remember: boolean) => {
      setConnectionError(null)
      const cleanEmail = email.trim().toLowerCase()

      const { data: authRes, error: authErr } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        })

      if (authErr || !authRes.user) {
        throw new Error(authErr?.message || "Email atau kata sandi salah.")
      }

      const userData = await fetchUserProfile(authRes.user)
      if (!userData) {
        throw new Error("Akun Anda dinonaktifkan atau belum terdaftar.")
      }

      setUser(userData)
      writeSavedSession(userData, remember)
    },
    [fetchUserProfile],
  )

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    clearSupabaseStorage()
    setUser(null)
    setConnectionError(null)
  }, [])

  const updateProfile = useCallback(
    async (
      profile: Pick<AuthUser, "name" | "phone" | "position" | "department">,
    ) => {
      if (!user) return

      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (session?.user && profile.name) {
        await supabase.auth.updateUser({
          data: { name: profile.name },
        })
      }

      const { error } = await supabase
        .from("users")
        .update({ name: profile.name })
        .eq("id", user.id)

      if (error) {
        throw new Error("Gagal memperbarui profil.")
      }

      const updated: AuthUser = { ...user, ...profile }
      setUser(updated)
      writeSavedSession(updated, true)
    },
    [user],
  )

  const value = useMemo(
    () => ({
      user,
      checkingSession,
      connectionError,
      login,
      logout,
      updateProfile,
    }),
    [user, checkingSession, connectionError, login, logout, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used inside AuthProvider")
  return context
}
