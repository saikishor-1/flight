import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { bookingAPI } from '../api'
import toast from 'react-hot-toast'
import './PassengerDetailsPage.css'

const MEALS = ['none', 'vegetarian', 'vegan', 'halal', 'kosher']

function PassengerForm({ index, seat, data, onChange }) {
    const today = new Date().toISOString().split('T')[0]
    return (
        <div className="passenger-form glass-card">
            <div className="passenger-form-header">
                <div className="passenger-num">Passenger {index + 1}</div>
                <span className="seat-label">Seat: <strong>{seat}</strong></span>
            </div>
            <div className="passenger-fields">
                <div className="form-group">
                    <label className="form-label">First Name</label>
                    <input type="text" className="form-input" placeholder="As on ID" required
                        value={data.first_name} onChange={e => onChange('first_name', e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input type="text" className="form-input" placeholder="As on ID" required
                        value={data.last_name} onChange={e => onChange('last_name', e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">Date of Birth</label>
                    <input type="date" className="form-input" max={today} required
                        value={data.date_of_birth} onChange={e => onChange('date_of_birth', e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">Passport / ID Number</label>
                    <input type="text" className="form-input" placeholder="Optional"
                        value={data.passport_number} onChange={e => onChange('passport_number', e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">Meal Preference</label>
                    <select className="form-select" value={data.meal_preference} onChange={e => onChange('meal_preference', e.target.value)}>
                        {MEALS.map(m => <option key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>)}
                    </select>
                </div>
            </div>
        </div>
    )
}

export default function PassengerDetailsPage() {
    const navigate = useNavigate()
    const { state } = useLocation()
    const { flight, passengers, selectedSeats, searchParams } = state || {}

    const [passengerData, setPassengerData] = useState(
        Array.from({ length: passengers || 1 }, (_, i) => ({
            first_name: '', last_name: '', date_of_birth: '', passport_number: '',
            seat_number: selectedSeats?.[i] || '',
            meal_preference: 'none',
        }))
    )
    const [loading, setLoading] = useState(false)

    if (!flight) { navigate('/'); return null }

    const updatePassenger = (index, field, value) => {
        setPassengerData(prev => {
            const arr = [...prev]
            arr[index] = { ...arr[index], [field]: value }
            return arr
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            const totalPrice = (flight.price * passengers).toFixed(2)
            const booking = await bookingAPI.create({
                flight_id: flight.id,
                total_price: totalPrice,
                num_passengers: passengers,
                passengers_data: passengerData,
            })
            navigate('/payment', { state: { booking: booking.data, flight, searchParams } })
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Failed to save details.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="passenger-page page">
            <div className="container">
                <div className="passenger-header">
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>← Back</button>
                    <div>
                        <h1 className="section-title">Passenger Details</h1>
                        <p className="section-subtitle">{flight.airline} · {flight.origin.city} → {flight.destination.city}</p>
                    </div>
                </div>

                <div className="passenger-layout">
                    <div className="passenger-list">
                        <form id="passenger-form" onSubmit={handleSubmit}>
                            {passengerData.map((p, i) => (
                                <PassengerForm
                                    key={i} index={i} seat={selectedSeats?.[i]}
                                    data={p} onChange={(field, val) => updatePassenger(i, field, val)}
                                />
                            ))}
                        </form>
                    </div>

                    <aside className="passenger-summary glass-card">
                        <h3>Fare Summary</h3>
                        <div className="fare-row"><span>Base Fare × {passengers}</span><span>₹{(flight.price * passengers).toLocaleString('en-IN')}</span></div>
                        <div className="fare-row"><span>Taxes & Fees</span><span>₹{Math.round(flight.price * passengers * 0.12).toLocaleString('en-IN')}</span></div>
                        <div className="divider" />
                        <div className="fare-row total">
                            <span>Total</span>
                            <span>₹{(flight.price * passengers * 1.12).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                        </div>
                        <button form="passenger-form" type="submit" className="btn btn-gold btn-full" disabled={loading}>
                            {loading ? 'Processing...' : 'Proceed to Payment →'}
                        </button>
                    </aside>
                </div>
            </div>
        </div>
    )
}
