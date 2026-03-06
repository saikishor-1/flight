import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const token = localStorage.getItem('access_token')
        if (token) {
            authAPI.me()
                .then((res) => setUser(res.data))
                .catch(() => {
                    localStorage.removeItem('access_token')
                    localStorage.removeItem('refresh_token')
                })
                .finally(() => setLoading(false))
        } else {
            setLoading(false)
        }
    }, [])

    const login = async (credentials) => {
        const res = await authAPI.login(credentials)
        localStorage.setItem('access_token', res.data.tokens.access)
        localStorage.setItem('refresh_token', res.data.tokens.refresh)
        setUser(res.data.user)
        return res.data
    }

    const register = async (data) => {
        const res = await authAPI.register(data)
        localStorage.setItem('access_token', res.data.tokens.access)
        localStorage.setItem('refresh_token', res.data.tokens.refresh)
        setUser(res.data.user)
        return res.data
    }

    const logout = async () => {
        const refresh = localStorage.getItem('refresh_token')
        try { await authAPI.logout({ refresh }) } catch { }
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)
