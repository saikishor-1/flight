import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { flightAPI } from '../api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import './SearchResultsPage.css'

function FlightCard({ flight, passengers, onSelect }) {
    const dep = new Date(flight.departure_time)
    const arr = new Date(flight.arrival_time)
    const fmt = (d) => d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
    const fmtDate = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    const totalPrice = (flight.price * passengers).toFixed(0)

    return (
        <div className="flight-card glass-card animate-fadeInUp">
            <div className="flight-main">
                <div className="airline-info">
                    <div className="airline-logo">{flight.airline_code}</div>
                    <div>
                        <div className="airline-name">{flight.airline}</div>
                        <div className="flight-num">{flight.flight_number}</div>
                    </div>
                </div>

                <div className="flight-route">
                    <div className="route-time">
                        <span className="time">{fmt(dep)}</span>
                        <span className="airport-code">{flight.origin.code}</span>
                        <span className="airport-city">{flight.origin.city}</span>
                    </div>
                    <div className="route-middle">
                        <span className="duration">{flight.duration_display}</span>
                        <div className="route-line"><div className="plane-dot" /></div>
                        <span className="nonstop">Non-stop</span>
                    </div>
                    <div className="route-time text-right">
                        <span className="time">{fmt(arr)}</span>
                        <span className="airport-code">{flight.destination.code}</span>
                        <span className="airport-city">{flight.destination.city}</span>
                    </div>
                </div>

                <div className="flight-price-action">
                    <div>
                        <div className="price">₹{Number(totalPrice).toLocaleString('en-IN')}</div>
                        <div className="price-note">for {passengers} {passengers === 1 ? 'passenger' : 'passengers'}</div>
                        <div className="seats-left">{flight.seats_available} seats left</div>
                    </div>
                    <button className="btn btn-gold" onClick={() => onSelect(flight)}>
                        Select
                    </button>
                </div>
            </div>

            {flight.amenities?.length > 0 && (
                <div className="flight-amenities">
                    {flight.amenities.map((a, i) => (
                        <span key={i} className="amenity-tag">✓ {a}</span>
                    ))}
                </div>
            )}
        </div>
    )
}

export default function SearchResultsPage() {
    const [params] = useSearchParams()
    const navigate = useNavigate()
    const { user } = useAuth()

    const [flights, setFlights] = useState([])
    const [loading, setLoading] = useState(true)
    const [sortBy, setSortBy] = useState('price')

    const from = params.get('from'), to = params.get('to')
    const date = params.get('date'), passengers = +params.get('passengers') || 1
    const classType = params.get('class') || 'economy'
    const fromCity = params.get('fromCity'), toCity = params.get('toCity')

    useEffect(() => {
        const fetch = async () => {
            setLoading(true)
            try {
                const res = await flightAPI.search({ from, to, date, passengers, class: classType })
                setFlights(res.data.results || [])
            } catch {
                toast.error('Failed to load flights. Please try again.')
            } finally {
                setLoading(false)
            }
        }
        if (from && to && date) fetch()
    }, [from, to, date, passengers, classType])

    const sorted = [...flights].sort((a, b) => {
        if (sortBy === 'price') return a.price - b.price
        if (sortBy === 'duration') return a.duration_minutes - b.duration_minutes
        if (sortBy === 'departure') return new Date(a.departure_time) - new Date(b.departure_time)
        return 0
    })

    const handleSelect = (flight) => {
        if (!user) {
            toast.error('Please login to book a flight')
            navigate('/login')
            return
        }
        navigate('/seat-selection', { state: { flight, passengers, searchParams: Object.fromEntries(params) } })
    }

    return (
        <div className="search-results-page page">
            <div className="container">
                <div className="results-header">
                    <div>
                        <h1 className="page-heading">
                            {fromCity || from} <span className="arrow-span">→</span> {toCity || to}
                        </h1>
                        <p className="results-meta">
                            {new Date(date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                            {' · '}{passengers} {passengers === 1 ? 'Passenger' : 'Passengers'}
                            {' · '}<span className="class-badge">{classType}</span>
                        </p>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>← Modify Search</button>
                </div>

                {loading ? (
                    <div className="loading-screen" style={{ minHeight: 400 }}>
                        <div className="spinner" />
                        <p style={{ color: 'var(--text-secondary)' }}>Searching best flights...</p>
                    </div>
                ) : flights.length === 0 ? (
                    <div className="empty-state">
                        <div className="icon">✈️</div>
                        <h3>No flights found</h3>
                        <p>No flights available for {from} → {to} on {date}. Try a different date or route.</p>
                        <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('/')}>Search Again</button>
                    </div>
                ) : (
                    <div className="results-layout">
                        <aside className="results-sidebar glass-card">
                            <h3 className="sidebar-title">Sort By</h3>
                            {[
                                { value: 'price', label: '💰 Lowest Price' },
                                { value: 'duration', label: '⏱ Shortest Duration' },
                                { value: 'departure', label: '🌅 Earliest Departure' },
                            ].map(opt => (
                                <label key={opt.value} className="sort-option">
                                    <input type="radio" name="sort" value={opt.value} checked={sortBy === opt.value}
                                        onChange={() => setSortBy(opt.value)} />
                                    <span>{opt.label}</span>
                                </label>
                            ))}
                            <div className="sidebar-divider" />
                            <div className="results-count">
                                <strong>{flights.length}</strong> flights found
                            </div>
                        </aside>

                        <div className="results-list stagger">
                            {sorted.map(f => (
                                <FlightCard key={f.id} flight={f} passengers={passengers} onSelect={handleSelect} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
