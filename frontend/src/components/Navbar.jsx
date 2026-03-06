import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import './Navbar.css'

export default function Navbar() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const [menuOpen, setMenuOpen] = useState(false)

    const handleLogout = async () => {
        await logout()
        toast.success('Logged out successfully')
        navigate('/')
        setMenuOpen(false)
    }

    return (
        <nav className="navbar">
            <div className="navbar-inner container">
                <Link to="/" className="navbar-logo">
                    <span className="logo-icon">✈</span>
                    <span className="logo-text">Sky<span className="logo-accent">Book</span></span>
                </Link>

                <div className={`navbar-menu ${menuOpen ? 'open' : ''}`}>
                    <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Home</Link>
                    {user && (
                        <Link to="/dashboard" className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                            My Bookings
                        </Link>
                    )}
                    {user?.is_staff && (
                        <Link to="/admin" className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                            Admin
                        </Link>
                    )}
                </div>

                <div className="navbar-actions">
                    {user ? (
                        <div className="user-menu">
                            <div className="user-avatar" title={user.email}>
                                {(user.first_name?.[0] || user.username?.[0] || 'U').toUpperCase()}
                            </div>
                            <div className="user-dropdown">
                                <div className="user-info">
                                    <strong>{user.first_name ? `${user.first_name} ${user.last_name}` : user.username}</strong>
                                    <span>{user.email}</span>
                                </div>
                                <div className="dropdown-divider" />
                                <Link to="/dashboard" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                                    📋 My Bookings
                                </Link>
                                {user.is_staff && (
                                    <Link to="/admin" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                                        ⚙️ Admin Panel
                                    </Link>
                                )}
                                <div className="dropdown-divider" />
                                <button className="dropdown-item danger" onClick={handleLogout}>
                                    🚪 Logout
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="auth-buttons">
                            <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
                            <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
                        </div>
                    )}
                    <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
                        <span /><span /><span />
                    </button>
                </div>
            </div>
        </nav>
    )
}
