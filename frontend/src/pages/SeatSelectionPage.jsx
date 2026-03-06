import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import './SeatSelectionPage.css'

const ROWS = 30
const COLS = ['A', 'B', 'C', 'D', 'E', 'F']

function generateSeats(flight) {
    const booked = new Set()
    const total = flight.seats_total - flight.seats_available
    while (booked.size < total) {
        booked.add(`${Math.floor(Math.random() * ROWS) + 1}${COLS[Math.floor(Math.random() * 6)]}`)
    }
    return booked
}

export default function SeatSelectionPage() {
    const navigate = useNavigate()
    const { state } = useLocation()
    const { flight, passengers, searchParams } = state || {}

    const [bookedSeats] = useState(() => generateSeats(flight || { seats_total: 180, seats_available: 120 }))
    const [selected, setSelected] = useState([])

    if (!flight) { navigate('/'); return null }

    const toggleSeat = (seat) => {
        if (bookedSeats.has(seat)) return
        if (selected.includes(seat)) {
            setSelected(selected.filter(s => s !== seat))
        } else if (selected.length < passengers) {
            setSelected([...selected, seat])
        }
    }

    const handleContinue = () => {
        navigate('/passenger-details', { state: { flight, passengers, selectedSeats: selected, searchParams } })
    }

    return (
        <div className="seat-page page">
            <div className="container">
                <div className="seat-header">
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>← Back</button>
                    <div>
                        <h1 className="section-title">Select Your Seats</h1>
                        <p className="section-subtitle">{flight.airline} {flight.flight_number} · Select {passengers} seat{passengers > 1 ? 's' : ''}</p>
                    </div>
                </div>

                <div className="seat-layout">
                    <div className="seat-map-section glass-card">
                        {/* Legend */}
                        <div className="seat-legend">
                            {[
                                { cls: 'available', label: 'Available' },
                                { cls: 'selected', label: 'Selected' },
                                { cls: 'booked', label: 'Booked' },
                            ].map(l => (
                                <div key={l.cls} className="legend-item">
                                    <div className={`legend-seat seat-${l.cls}`} />
                                    <span>{l.label}</span>
                                </div>
                            ))}
                        </div>
                        <div className="divider" />

                        {/* Column headers */}
                        <div className="col-headers">
                            <div className="row-num" />
                            {COLS.map((c, i) => (
                                <div key={c} className={`col-header ${i === 2 ? 'aisle-gap' : ''}`}>{c}</div>
                            ))}
                        </div>

                        {/* Seat rows */}
                        <div className="seat-rows">
                            {Array.from({ length: ROWS }, (_, r) => r + 1).map(row => (
                                <div key={row} className="seat-row">
                                    <div className="row-num">{row}</div>
                                    {COLS.map((col, ci) => {
                                        const seat = `${row}${col}`
                                        const isBooked = bookedSeats.has(seat)
                                        const isSelected = selected.includes(seat)
                                        return (
                                            <button
                                                key={seat}
                                                className={`seat ${ci === 2 ? 'aisle-gap' : ''} seat-${isBooked ? 'booked' : isSelected ? 'selected' : 'available'}`}
                                                onClick={() => toggleSeat(seat)}
                                                disabled={isBooked}
                                                title={seat}
                                            >
                                                {isSelected ? '✓' : ''}
                                            </button>
                                        )
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>

                    <aside className="seat-summary glass-card">
                        <h3 className="summary-title">Summary</h3>
                        <div className="summary-flight">
                            <div className="summary-row"><span>Flight</span><strong>{flight.flight_number}</strong></div>
                            <div className="summary-row"><span>Airline</span><strong>{flight.airline}</strong></div>
                            <div className="summary-row"><span>From</span><strong>{flight.origin.city}</strong></div>
                            <div className="summary-row"><span>To</span><strong>{flight.destination.city}</strong></div>
                            <div className="summary-row"><span>Passengers</span><strong>{passengers}</strong></div>
                        </div>
                        <div className="divider" />
                        <div className="selected-seats">
                            <h4>Selected Seats</h4>
                            {selected.length === 0 ? (
                                <p className="no-seats">No seats selected yet</p>
                            ) : (
                                <div className="seat-tags">
                                    {selected.map(s => <span key={s} className="seat-tag">{s}</span>)}
                                </div>
                            )}
                        </div>
                        <div className="divider" />
                        <div className="summary-price">
                            <span>Total</span>
                            <strong className="price-total">₹{(flight.price * passengers).toLocaleString('en-IN')}</strong>
                        </div>
                        <button
                            className="btn btn-gold btn-full"
                            disabled={selected.length < passengers}
                            onClick={handleContinue}
                        >
                            Continue ({selected.length}/{passengers})
                        </button>
                        {selected.length < passengers && (
                            <p className="seat-hint">Select {passengers - selected.length} more seat{passengers - selected.length > 1 ? 's' : ''}</p>
                        )}
                    </aside>
                </div>
            </div>
        </div>
    )
}
