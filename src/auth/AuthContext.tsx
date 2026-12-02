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

function readSavedSession(): AuthUser | null {
  try {
    const raw =
      localStorage.getItem(LOCAL_SESSION_KEY) ??
      sessionStorage.getItem(LOCAL_SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [connectionError, setConnectionError] = useState<string | null>(null)

  const fetchUserProfile = async (supabaseUser: any): Promise<AuthUser> => {
    try {
      const { data: profileRow } = await supabase
        .from("users")
        .select("*")
        .eq("id", supabaseUser.id)
        .maybeSingle()

      if (profileRow) {
        return {
          id: String(profileRow.id || supabaseUser.id),
          email: supabaseUser.email || profileRow.email || "",
          name: profileRow.name || supabaseUser.user_metadata?.name || "User",
          role:
            String(profileRow.role).toLowerCase() === "operator"
              ? "operator"
              : "admin",
          phone: profileRow.phone || "",
          position: profileRow.position || "",
          department: profileRow.department || "",
        }
      }

      const fallbackRole = supabaseUser.user_metadata?.role || "admin"
      const defaultUser: AuthUser = {
        id: supabaseUser.id,
        email: supabaseUser.email || "",
        name: supabaseUser.user_metadata?.name || "Administrator",
        role:
          String(fallbackRole).toLowerCase() === "operator"
            ? "operator"
            : "admin",
        phone: "",
        position: "",
        department: "",
      }

      await supabase.from("users").upsert({
        id: defaultUser.id,
        name: defaultUser.name,
        email: defaultUser.email,
        role: defaultUser.role,
      })

      return defaultUser
    } catch (err) {
      console.error("Error fetching user profile from Supabase:", err)
      return {
        id: supabaseUser.id,
        email: supabaseUser.email || "",
        name: supabaseUser.user_metadata?.name || "User",
        role: "admin",
        phone: "",
        position: "",
        department: "",
      }
    }
  }

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!active) return
      if (session?.user) {
        const userData = await fetchUserProfile(session.user)
        if (!active) return
        setUser(userData)
        writeSavedSession(userData, true)
      } else {
        const saved = readSavedSession()
        setUser(saved)
      }
      setCheckingSession(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return
      if (session?.user) {
        const userData = await fetchUserProfile(session.user)
        if (!active) return
        setUser(userData)
        writeSavedSession(userData, true)
      } else {
        const saved = readSavedSession()
        setUser(saved)
      }
      setCheckingSession(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const login = useCallback(
    async (email: string, password: string, remember: boolean) => {
      setConnectionError(null)
      const cleanEmail = email.trim().toLowerCase()

      // 1. Coba login lewat Supabase Auth dulu (kalau akun memang ada di Authentication)
      const { data: authRes, error: authErr } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        })

      if (!authErr && authRes.user) {
        const userData = await fetchUserProfile(authRes.user)
        setUser(userData)
        writeSavedSession(userData, remember)
        return
      }

      // 2. Fallback: cek langsung ke tabel public.users (untuk user yang ditambah dari web)
      const { data: dbUser, error: dbErr } = await supabase
        .from("users")
        .select("*")
        .ilike("email", cleanEmail)
        .maybeSingle()

      if (dbErr || !dbUser) {
        throw new Error(authErr?.message || "Email atau kata sandi salah.")
      }

      if (!dbUser.password || String(dbUser.password) !== password) {
        throw new Error("Email atau kata sandi salah.")
      }

      const dbUserData: AuthUser = {
        id: String(dbUser.id),
        email: String(dbUser.email || cleanEmail),
        name: String(dbUser.name || "Operator"),
        role:
          String(dbUser.role).toLowerCase() === "operator"
            ? "operator"
            : "admin",
        phone: String(dbUser.phone || ""),
        position: String(dbUser.position || ""),
        department: String(dbUser.department || ""),
      }

      setUser(dbUserData)
      writeSavedSession(dbUserData, remember)
    },
    []
  )

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    writeSavedSession(null, false)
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

      await supabase
        .from("users")
        .update({
          name: profile.name,
          phone: profile.phone,
          position: profile.position,
          department: profile.department,
        })
        .eq("id", user.id)

      const updated: AuthUser = { ...user, ...profile }
      setUser(updated)
      writeSavedSession(updated, true)
    },
    [user]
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
    [user, checkingSession, connectionError, login, logout, updateProfile]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used inside AuthProvider")
  return context
}