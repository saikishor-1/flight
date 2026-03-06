import { useState, useEffect } from 'react'
import { adminAPI } from '../api'
import toast from 'react-hot-toast'
import './AdminPage.css'

const TABS = ['Flights', 'Bookings', 'Users']

const BLANK_FLIGHT = {
    airline: '', airline_code: '', flight_number: '', origin_id: '', destination_id: '',
    departure_time: '', arrival_time: '', duration_minutes: '', price: '',
    seats_total: 180, seats_available: 180, class_type: 'economy', status: 'scheduled',
}

export default function AdminPage() {
    const [tab, setTab] = useState('Flights')
    const [flights, setFlights] = useState([])
    const [bookings, setBookings] = useState([])
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(false)
    const [showFlightForm, setShowFlightForm] = useState(false)
    const [flightForm, setFlightForm] = useState(BLANK_FLIGHT)
    const [editId, setEditId] = useState(null)

    const loadData = async () => {
        setLoading(true)
        try {
            if (tab === 'Flights') {
                const res = await adminAPI.listFlights(); setFlights(res.data.results || res.data)
            } else if (tab === 'Bookings') {
                const res = await adminAPI.listBookings(); setBookings(res.data)
            } else {
                const res = await adminAPI.listUsers(); setUsers(res.data.results || res.data)
            }
        } catch { toast.error('Failed to load data') }
        finally { setLoading(false) }
    }

    useEffect(() => { loadData() }, [tab])

    const handleFlightSubmit = async (e) => {
        e.preventDefault()
        try {
            if (editId) {
                await adminAPI.updateFlight(editId, flightForm)
                toast.success('Flight updated!')
            } else {
                await adminAPI.createFlight(flightForm)
                toast.success('Flight created!')
            }
            setShowFlightForm(false); setFlightForm(BLANK_FLIGHT); setEditId(null)
            loadData()
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Operation failed')
        }
    }

    const deleteFlight = async (id) => {
        if (!window.confirm('Delete this flight?')) return
        try { await adminAPI.deleteFlight(id); toast.success('Deleted'); loadData() }
        catch { toast.error('Delete failed') }
    }

    const updateBookingStatus = async (id, status) => {
        try { await adminAPI.updateBooking(id, { status }); toast.success('Status updated'); loadData() }
        catch { toast.error('Update failed') }
    }

    const ff = (field, val) => setFlightForm(p => ({ ...p, [field]: val }))

    return (
        <div className="admin-page page">
            <div className="container">
                <div className="admin-header">
                    <h1 className="section-title">⚙️ Admin Panel</h1>
                    <p className="section-subtitle">Manage flights, bookings, and users</p>
                </div>

                {/* Tabs */}
                <div className="admin-tabs">
                    {TABS.map(t => (
                        <button key={t} className={`admin-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</button>
                    ))}
                </div>

                {/* ─── FLIGHTS TAB ─── */}
                {tab === 'Flights' && (
                    <div>
                        <div className="tab-actions">
                            <span className="tab-count">{flights.length} flights</span>
                            <button className="btn btn-gold btn-sm" onClick={() => { setShowFlightForm(!showFlightForm); setEditId(null); setFlightForm(BLANK_FLIGHT) }}>
                                {showFlightForm ? '✕ Close' : '+ Add Flight'}
                            </button>
                        </div>

                        {showFlightForm && (
                            <div className="flight-form-card glass-card animate-fadeInUp">
                                <h3>{editId ? 'Edit Flight' : 'Add New Flight'}</h3>
                                <form onSubmit={handleFlightSubmit} className="flight-form">
                                    <div className="form-group"><label className="form-label">Airline Name</label>
                                        <input className="form-input" value={flightForm.airline} onChange={e => ff('airline', e.target.value)} required /></div>
                                    <div className="form-group"><label className="form-label">Airline Code</label>
                                        <input className="form-input" value={flightForm.airline_code} onChange={e => ff('airline_code', e.target.value)} required /></div>
                                    <div className="form-group"><label className="form-label">Flight Number</label>
                                        <input className="form-input" value={flightForm.flight_number} onChange={e => ff('flight_number', e.target.value)} required /></div>
                                    <div className="form-group"><label className="form-label">Origin Airport ID</label>
                                        <input className="form-input" type="number" value={flightForm.origin_id} onChange={e => ff('origin_id', e.target.value)} required /></div>
                                    <div className="form-group"><label className="form-label">Destination Airport ID</label>
                                        <input className="form-input" type="number" value={flightForm.destination_id} onChange={e => ff('destination_id', e.target.value)} required /></div>
                                    <div className="form-group"><label className="form-label">Departure</label>
                                        <input className="form-input" type="datetime-local" value={flightForm.departure_time} onChange={e => ff('departure_time', e.target.value)} required /></div>
                                    <div className="form-group"><label className="form-label">Arrival</label>
                                        <input className="form-input" type="datetime-local" value={flightForm.arrival_time} onChange={e => ff('arrival_time', e.target.value)} required /></div>
                                    <div className="form-group"><label className="form-label">Duration (mins)</label>
                                        <input className="form-input" type="number" value={flightForm.duration_minutes} onChange={e => ff('duration_minutes', e.target.value)} required /></div>
                                    <div className="form-group"><label className="form-label">Price (₹)</label>
                                        <input className="form-input" type="number" step="0.01" value={flightForm.price} onChange={e => ff('price', e.target.value)} required /></div>
                                    <div className="form-group"><label className="form-label">Seats Available</label>
                                        <input className="form-input" type="number" value={flightForm.seats_available} onChange={e => ff('seats_available', e.target.value)} /></div>
                                    <div className="form-group"><label className="form-label">Class</label>
                                        <select className="form-select" value={flightForm.class_type} onChange={e => ff('class_type', e.target.value)}>
                                            {['economy', 'business', 'first'].map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                                        </select></div>
                                    <div className="form-group"><label className="form-label">Status</label>
                                        <select className="form-select" value={flightForm.status} onChange={e => ff('status', e.target.value)}>
                                            {['scheduled', 'delayed', 'cancelled', 'completed'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                                        </select></div>
                                    <button type="submit" className="btn btn-primary" style={{ gridColumn: '1/-1' }}>{editId ? 'Update Flight' : 'Create Flight'}</button>
                                </form>
                            </div>
                        )}

                        {loading ? <div className="loading-screen" style={{ minHeight: 300 }}><div className="spinner" /></div> : (
                            <div className="admin-table-wrap glass-card">
                                <table className="admin-table">
                                    <thead><tr>
                                        <th>Flight</th><th>Airline</th><th>Route</th><th>Departure</th><th>Price</th><th>Seats</th><th>Status</th><th>Actions</th>
                                    </tr></thead>
                                    <tbody>
                                        {flights.map(f => (
                                            <tr key={f.id}>
                                                <td><code>{f.flight_number}</code></td>
                                                <td>{f.airline}</td>
                                                <td>{f.origin?.code} → {f.destination?.code}</td>
                                                <td>{new Date(f.departure_time).toLocaleDateString()}</td>
                                                <td>₹{Number(f.price).toLocaleString('en-IN')}</td>
                                                <td>{f.seats_available}/{f.seats_total}</td>
                                                <td><span className={`badge badge-${f.status === 'scheduled' ? 'success' : f.status === 'delayed' ? 'warning' : 'danger'}`}>{f.status}</span></td>
                                                <td>
                                                    <div className="table-actions">
                                                        <button className="btn btn-ghost btn-sm" onClick={() => { setFlightForm({ ...f, origin_id: f.origin?.id, destination_id: f.destination?.id }); setEditId(f.id); setShowFlightForm(true) }}>Edit</button>
                                                        <button className="btn btn-danger btn-sm" onClick={() => deleteFlight(f.id)}>Del</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* ─── BOOKINGS TAB ─── */}
                {tab === 'Bookings' && (
                    <div>
                        <div className="tab-actions"><span className="tab-count">{bookings.length} bookings</span></div>
                        {loading ? <div className="loading-screen" style={{ minHeight: 300 }}><div className="spinner" /></div> : (
                            <div className="admin-table-wrap glass-card">
                                <table className="admin-table">
                                    <thead><tr><th>Ref</th><th>User</th><th>Flight</th><th>Passengers</th><th>Amount</th><th>Status</th><th>Update</th></tr></thead>
                                    <tbody>
                                        {bookings.map(b => (
                                            <tr key={b.id}>
                                                <td><code>{b.booking_ref}</code></td>
                                                <td>{b.user?.username}</td>
                                                <td>{b.flight?.flight_number}</td>
                                                <td>{b.num_passengers}</td>
                                                <td>₹{Number(b.total_price).toLocaleString('en-IN')}</td>
                                                <td><span className={`badge badge-${b.status === 'confirmed' ? 'success' : b.status === 'cancelled' ? 'danger' : 'warning'}`}>{b.status}</span></td>
                                                <td>
                                                    <select className="form-select" style={{ padding: '4px 8px', fontSize: 12, width: 120 }}
                                                        value={b.status} onChange={e => updateBookingStatus(b.id, e.target.value)}>
                                                        {['pending', 'confirmed', 'cancelled', 'completed'].map(s => <option key={s} value={s}>{s}</option>)}
                                                    </select>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* ─── USERS TAB ─── */}
                {tab === 'Users' && (
                    <div>
                        <div className="tab-actions"><span className="tab-count">{users.length} users</span></div>
                        {loading ? <div className="loading-screen" style={{ minHeight: 300 }}><div className="spinner" /></div> : (
                            <div className="admin-table-wrap glass-card">
                                <table className="admin-table">
                                    <thead><tr><th>ID</th><th>Username</th><th>Email</th><th>Name</th><th>Staff</th><th>Joined</th></tr></thead>
                                    <tbody>
                                        {users.map(u => (
                                            <tr key={u.id}>
                                                <td>{u.id}</td>
                                                <td><strong>{u.username}</strong></td>
                                                <td>{u.email}</td>
                                                <td>{u.first_name} {u.last_name}</td>
                                                <td>{u.is_staff ? <span className="badge badge-gold">Staff</span> : <span className="badge badge-info">User</span>}</td>
                                                <td>{new Date(u.date_joined).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
