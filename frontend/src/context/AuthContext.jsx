import { createContext, useContext, useState, useEffect } from 'react'
import { login as apiLogin, getCurrentUser } from '../api/auth'
import { getToken, getStoredUser, clearAuth } from '../api/http'

const AuthContext = createContext(null)

// 全局登录态：应用启动时先用本地缓存的用户信息快速渲染，
// 同时用 /api/auth/me 向后端校验 token 是否仍然有效
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (getToken() ? getStoredUser() : null))
  const [sessionStatus, setSessionStatus] = useState(() => (getToken() ? 'checking' : 'unverified'))
  const isLoading = sessionStatus === 'checking' && !user

  useEffect(() => {
    const token = getToken()
    if (!token) return

    let active = true
    const isCurrentSession = () => active && getToken() === token
    getCurrentUser()
      .then((currentUser) => {
        if (!isCurrentSession()) return
        setUser(currentUser)
        setSessionStatus('verified')
      })
      .catch((err) => {
        if (!isCurrentSession()) return
        setSessionStatus('unverified')
        if (err?.status === 401) {
          clearAuth()
          setUser(null)
        }
      })
    return () => { active = false }
  }, [])

  const login = async (username, password) => {
    const loggedInUser = await apiLogin(username, password)
    setUser(loggedInUser)
    setSessionStatus('verified')
    return loggedInUser
  }

  const logout = () => {
    clearAuth()
    setUser(null)
    setSessionStatus('unverified')
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, sessionStatus, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
