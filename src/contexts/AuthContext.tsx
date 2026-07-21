import {
  createContext,
  useContext,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import {
  getApiError,
  getCurrentUser,
  login as loginRequest,
} from '../services/api'
import type { Superadmin } from '../types'

interface AuthContextValue {
  user: Superadmin | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function clearStoredSession() {
  localStorage.removeItem('sijil-admin-token')
  localStorage.removeItem('sijil-admin-user')
}

function requireSuperadmin(user: Superadmin) {
  if (user.role !== 'superadmin') {
    throw new Error('This portal is restricted to platform superadmins.')
  }
  return user
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Superadmin | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('sijil-admin-token')
    if (!token) {
      setLoading(false)
      return
    }

    getCurrentUser()
      .then((nextUser) => setUser(requireSuperadmin(nextUser)))
      .catch(() => {
        clearStoredSession()
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  async function login(email: string, password: string) {
    try {
      const response = await loginRequest(email, password)
      const nextUser = requireSuperadmin(response.user)
      localStorage.setItem('sijil-admin-token', response.token)
      localStorage.setItem('sijil-admin-user', JSON.stringify(nextUser))
      setUser(nextUser)
    } catch (error) {
      clearStoredSession()
      if (error instanceof Error && error.message.includes('restricted')) throw error
      throw new Error(getApiError(error, 'Unable to sign in. Check your credentials.'))
    }
  }

  function logout() {
    clearStoredSession()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

export type LoginSubmitEvent = FormEvent<HTMLFormElement>
