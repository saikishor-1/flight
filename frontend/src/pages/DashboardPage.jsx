import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { bookingAPI } from '../api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import './DashboardPage.css'

function BookingCard({ booking, onCancel }) {
    const flight = booking.flight
    const dep = new Date(flight.departure_time)
    const fmt = (d) => d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
    const fmtDate = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

    const statusBadge = {
        confirmed: 'badge-success', pending: 'badge-warning',
        cancelled: 'badge-danger', completed: 'badge-info',
    }

    return (
        <div className={`booking-card glass-card ${booking.status === 'cancelled' ? 'cancelled' : ''}`}>
            <div className="booking-card-header">
                <div className="booking-ref-row">
                    <span className="booking-ref-label">Booking Ref:</span>
                    <strong className="booking-ref">{booking.booking_ref}</strong>
                </div>
                <span className={`badge ${statusBadge[booking.status] || 'badge-info'}`}>
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </span>
            </div>

            <div className="booking-flight">
                <div className="bk-route">
                    <span className="bk-city">{flight.origin.city}</span>
                    <span className="bk-arrow"> ✈ </span>
                    <span className="bk-city">{flight.destination.city}</span>
                </div>
                <div className="bk-time">{fmt(dep)} · {fmtDate(dep)}</div>
                <div className="bk-details">
                    {flight.airline} · {flight.flight_number} · {booking.num_passengers} pax
                </div>
            </div>

            <div className="booking-card-footer">
                <div className="bk-price">₹{Number(booking.total_price).toLocaleString('en-IN')}</div>
                <div className="bk-actions">
                    {booking.status !== 'cancelled' && (
                        <button
                            className="btn btn-danger btn-sm"
                            onClick={() => onCancel(booking.id, booking.booking_ref)}
                        >
                            Cancel
                        </button>
                    )}
                    <button className="btn btn-ghost btn-sm" onClick={() => window.print()}>
                        🖨 Ticket
                    </button>
                </div>
            </div>
        </div>
    )
}

export default function DashboardPage() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('all')

    const fetchBookings = async () => {
        try {
            const res = await bookingAPI.list()
            setBookings(res.data)
        } catch {
            toast.error('Failed to load bookings.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchBookings() }, [])

    const handleCancel = async (id, ref) => {
        if (!window.confirm(`Cancel booking ${ref}? This cannot be undone.`)) return
        try {
            await bookingAPI.cancel(id)
            toast.success('Booking cancelled. Refund initiated.')
            fetchBookings()
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to cancel booking.')
        }
    }

    const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter)

    return (
        <div className="dashboard-page page">
            <div className="container">
                <div className="dashboard-header">
                    <div className="user-welcome">
                        <div className="welcome-avatar">
                            {(user?.first_name?.[0] || user?.username?.[0] || 'U').toUpperCase()}
                        </div>
                        <div>
                            <h1 className="section-title">Hello, {user?.first_name || user?.username}!</h1>
                            <p className="section-subtitle">Here are all your flight bookings</p>
                        </div>
                    </div>
                    <button className="btn btn-gold" onClick={() => navigate('/')}>+ Book New Flight</button>
                </div>

                {/* Stats */}
                <div className="dashboard-stats stagger">
                    {[
                        { label: 'Total Bookings', value: bookings.length, icon: '📋' },
                        { label: 'Confirmed', value: bookings.filter(b => b.status === 'confirmed').length, icon: '✅' },
                        { label: 'Cancelled', value: bookings.filter(b => b.status === 'cancelled').length, icon: '❌' },
                        { label: 'Total Spent', value: `₹${bookings.filter(b => b.status !== 'cancelled').reduce((sum, b) => sum + Number(b.total_price), 0).toLocaleString('en-IN')}`, icon: '💰' },
                    ].map((s, i) => (
                        <div key={i} className="stat-card glass-card">
                            <div className="stat-icon">{s.icon}</div>
                            <div className="stat-value">{s.value}</div>
                            <div className="stat-label">{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Filters */}
                <div className="booking-filters">
                    {['all', 'confirmed', 'pending', 'cancelled'].map(f => (
                        <button key={f} className={`filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Bookings */}
                {loading ? (
                    <div className="loading-screen" style={{ minHeight: 300 }}><div className="spinner" /></div>
                ) : filtered.length === 0 ? (
                    <div className="empty-state">
                        <div className="icon">✈️</div>
                        <h3>No bookings found</h3>
                        <p>{filter === 'all' ? "You haven't booked any flights yet." : `No ${filter} bookings.`}</p>
                        {filter === 'all' && <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('/')}>Book Your First Flight</button>}
                    </div>
                ) : (
                    <div className="bookings-grid stagger">
                        {filtered.map(b => (
                            <BookingCard key={b.id} booking={b} onCancel={handleCancel} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
