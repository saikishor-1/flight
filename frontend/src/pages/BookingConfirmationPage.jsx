import { useNavigate, useLocation } from 'react-router-dom'
import './BookingConfirmationPage.css'

export default function BookingConfirmationPage() {
    const navigate = useNavigate()
    const { state } = useLocation()
    const { booking, transaction_id } = state || {}

    if (!booking) { navigate('/'); return null }

    const flight = booking.flight
    const dep = new Date(flight.departure_time)
    const arr = new Date(flight.arrival_time)
    const fmt = (d) => d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
    const fmtDate = (d) => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

    const handlePrint = () => window.print()

    return (
        <div className="confirmation-page page">
            <div className="container">
                <div className="confirmation-card glass-card animate-fadeInUp">
                    {/* Success Header */}
                    <div className="success-header">
                        <div className="success-circle">✓</div>
                        <h1>Booking Confirmed!</h1>
                        <p>Your flight has been booked successfully. Have a great trip! ✈️</p>
                    </div>

                    <div className="ticket" id="ticket">
                        {/* Booking Ref */}
                        <div className="ticket-header">
                            <div>
                                <div className="ticket-label">Booking Reference</div>
                                <div className="ticket-ref">{booking.booking_ref}</div>
                            </div>
                            <div className="ticket-status">
                                <span className="badge badge-success">✓ Confirmed</span>
                            </div>
                        </div>

                        <div className="ticket-divider">
                            <div className="ticket-circle left" />
                            <div className="ticket-dashes" />
                            <div className="ticket-circle right" />
                        </div>

                        {/* Flight Info */}
                        <div className="ticket-flight">
                            <div className="ticket-airport">
                                <div className="ticket-time">{fmt(dep)}</div>
                                <div className="ticket-code">{flight.origin.code}</div>
                                <div className="ticket-city">{flight.origin.city}</div>
                                <div className="ticket-date">{fmtDate(dep)}</div>
                            </div>

                            <div className="ticket-middle">
                                <div className="ticket-airline">{flight.airline}</div>
                                <div className="ticket-duration">{flight.duration_display}</div>
                                <div className="duration-line">
                                    <div className="plane-icon">✈</div>
                                </div>
                                <div className="ticket-fnumber">{flight.flight_number}</div>
                            </div>

                            <div className="ticket-airport text-right">
                                <div className="ticket-time">{fmt(arr)}</div>
                                <div className="ticket-code">{flight.destination.code}</div>
                                <div className="ticket-city">{flight.destination.city}</div>
                                <div className="ticket-date">{fmtDate(arr)}</div>
                            </div>
                        </div>

                        <div className="ticket-divider">
                            <div className="ticket-circle left" />
                            <div className="ticket-dashes" />
                            <div className="ticket-circle right" />
                        </div>

                        {/* Passengers */}
                        <div className="ticket-passengers">
                            <h3 className="tp-title">Passengers</h3>
                            <div className="passengers-list">
                                {booking.passengers?.map((p, i) => (
                                    <div key={i} className="passenger-item">
                                        <span className="p-name">{p.first_name} {p.last_name}</span>
                                        <span className="p-seat badge badge-gold">Seat {p.seat_number || 'TBA'}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="ticket-divider">
                            <div className="ticket-circle left" />
                            <div className="ticket-dashes" />
                            <div className="ticket-circle right" />
                        </div>

                        {/* Payment Info */}
                        <div className="ticket-payment">
                            <div className="tp-row"><span>Amount Paid</span><strong>₹{Number(booking.total_price).toLocaleString('en-IN')}</strong></div>
                            <div className="tp-row"><span>Transaction ID</span><code>{transaction_id}</code></div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="confirmation-actions">
                        <button className="btn btn-ghost" onClick={handlePrint}>🖨 Print / Download Ticket</button>
                        <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>📋 View My Bookings</button>
                        <button className="btn btn-gold" onClick={() => navigate('/')}>✈ Book Another Flight</button>
                    </div>
                </div>
            </div>
        </div>
    )
}
