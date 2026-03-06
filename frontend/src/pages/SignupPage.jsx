import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import './AuthPages.css'

export default function SignupPage() {
    const { register } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ username: '', email: '', first_name: '', last_name: '', password: '', password2: '' })
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (form.password !== form.password2) {
            toast.error('Passwords do not match.')
            return
        }
        setLoading(true)
        try {
            await register(form)
            toast.success('Account created! Welcome to SkyBook 🎉')
            navigate('/')
        } catch (err) {
            const errors = err.response?.data
            if (errors) {
                const msgs = Object.values(errors).flat()
                toast.error(msgs[0] || 'Registration failed.')
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-page page">
            <div className="auth-orbs">
                <div className="auth-orb auth-orb-1" />
                <div className="auth-orb auth-orb-2" />
            </div>
            <div className="auth-container">
                <div className="auth-card glass-card animate-fadeInUp" style={{ maxWidth: 520 }}>
                    <div className="auth-header">
                        <div className="auth-logo">✈ SkyBook</div>
                        <h1 className="auth-title">Create Account</h1>
                        <p className="auth-subtitle">Join millions of travellers today</p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">First Name</label>
                                <input type="text" className="form-input" placeholder="John"
                                    value={form.first_name} onChange={e => setForm(p => ({ ...p, first_name: e.target.value }))} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Last Name</label>
                                <input type="text" className="form-input" placeholder="Doe"
                                    value={form.last_name} onChange={e => setForm(p => ({ ...p, last_name: e.target.value }))} required />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Username</label>
                            <input type="text" className="form-input" placeholder="johndoe"
                                value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input type="email" className="form-input" placeholder="john@example.com"
                                value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
                        </div>
                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <input type="password" className="form-input" placeholder="Min 8 chars"
                                    value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required minLength={8} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Confirm Password</label>
                                <input type="password" className="form-input" placeholder="Repeat password"
                                    value={form.password2} onChange={e => setForm(p => ({ ...p, password2: e.target.value }))} required />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                            {loading ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Creating account...</> : 'Create Account'}
                        </button>
                    </form>

                    <div className="auth-footer">
                        Already have an account? <Link to="/login"><strong>Sign in</strong></Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
