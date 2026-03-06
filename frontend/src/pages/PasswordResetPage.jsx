import { useState } from 'react'
import { Link } from 'react-router-dom'
import { authAPI } from '../api'
import toast from 'react-hot-toast'
import './AuthPages.css'

export default function PasswordResetPage() {
    const [email, setEmail] = useState('')
    const [sent, setSent] = useState(false)
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            await authAPI.passwordReset({ email })
            setSent(true)
            toast.success('Reset link sent!')
        } catch {
            toast.error('No account found with this email.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-page page">
            <div className="auth-orbs"><div className="auth-orb auth-orb-1" /><div className="auth-orb auth-orb-2" /></div>
            <div className="auth-container">
                <div className="auth-card glass-card animate-fadeInUp">
                    <div className="auth-header">
                        <div className="auth-logo">✈ SkyBook</div>
                        {sent ? (
                            <>
                                <div className="auth-success-icon">📧</div>
                                <h1 className="auth-title">Check your email</h1>
                                <p className="auth-subtitle">We've sent a password reset link to <strong>{email}</strong></p>
                            </>
                        ) : (
                            <>
                                <h1 className="auth-title">Forgot Password?</h1>
                                <p className="auth-subtitle">Enter your email and we'll send you a reset link</p>
                            </>
                        )}
                    </div>

                    {!sent && (
                        <form onSubmit={handleSubmit} className="auth-form">
                            <div className="form-group">
                                <label className="form-label">Email Address</label>
                                <input type="email" className="form-input" placeholder="you@example.com"
                                    value={email} onChange={e => setEmail(e.target.value)} required />
                            </div>
                            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                                {loading ? 'Sending...' : 'Send Reset Link'}
                            </button>
                        </form>
                    )}

                    <div className="auth-footer">
                        <Link to="/login">← Back to Login</Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
