import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { airportAPI } from '../api'
import './HomePage.css'

const POPULAR_ROUTES = [
    { from: 'DEL', to: 'BOM', fromCity: 'Delhi', toCity: 'Mumbai', price: '₹2,499' },
    { from: 'BOM', to: 'GOI', fromCity: 'Mumbai', toCity: 'Goa', price: '₹1,899' },
    { from: 'DEL', to: 'BLR', fromCity: 'Delhi', toCity: 'Bengaluru', price: '₹3,299' },
    { from: 'BLR', to: 'MAA', fromCity: 'Bengaluru', toCity: 'Chennai', price: '₹1,599' },
    { from: 'DEL', to: 'HYD', fromCity: 'Delhi', toCity: 'Hyderabad', price: '₹2,799' },
    { from: 'BOM', to: 'CCU', fromCity: 'Mumbai', toCity: 'Kolkata', price: '₹3,999' },
]

function AirportInput({ label, value, onChange, placeholder }) {
    const [suggestions, setSuggestions] = useState([])
    const [inputVal, setInputVal] = useState(value?.city ? `${value.city} (${value.code})` : '')
    const [showDrop, setShowDrop] = useState(false)

    const handleChange = async (e) => {
        const q = e.target.value
        setInputVal(q)
        if (q.length >= 2) {
            try {
                const res = await airportAPI.search(q)
                setSuggestions(res.data.results || res.data)
                setShowDrop(true)
            } catch { }
        } else {
            setSuggestions([])
            setShowDrop(false)
        }
    }

    const select = (airport) => {
        setInputVal(`${airport.city} (${airport.code})`)
        onChange(airport)
        setShowDrop(false)
        setSuggestions([])
    }

    return (
        <div className="airport-field">
            <label className="form-label">{label}</label>
            <div className="airport-input-wrap">
                <input
                    className="form-input airport-input"
                    value={inputVal}
                    onChange={handleChange}
                    placeholder={placeholder}
                    onFocus={() => suggestions.length && setShowDrop(true)}
                    onBlur={() => setTimeout(() => setShowDrop(false), 150)}
                    autoComplete="off"
                />
                {showDrop && suggestions.length > 0 && (
                    <ul className="airport-suggestions">
                        {suggestions.slice(0, 6).map((a) => (
                            <li key={a.id} onMouseDown={() => select(a)}>
                                <span className="suggest-code">{a.code}</span>
                                <span className="suggest-city">{a.city}</span>
                                <span className="suggest-name">{a.name}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    )
}

export default function HomePage() {
    const navigate = useNavigate()
    const today = new Date().toISOString().split('T')[0]

    const [form, setForm] = useState({
        origin: null,
        destination: null,
        date: today,
        returnDate: '',
        passengers: 1,
        classType: 'economy',
        tripType: 'oneway',
    })

    const handleSearch = (e) => {
        e.preventDefault()
        if (!form.origin || !form.destination) return
        const params = new URLSearchParams({
            from: form.origin.code,
            to: form.destination.code,
            date: form.date,
            passengers: form.passengers,
            class: form.classType,
            fromCity: form.origin.city,
            toCity: form.destination.city,
        })
        navigate(`/search?${params}`)
    }

    const fillRoute = (route) => {
        setForm(prev => ({
            ...prev,
            origin: { code: route.from, city: route.fromCity },
            destination: { code: route.to, city: route.toCity },
        }))
    }

    return (
        <div className="home-page">
            {/* Hero */}
            <section className="hero">
                <div className="hero-bg">
                    <div className="orb orb-1" />
                    <div className="orb orb-2" />
                    <div className="orb orb-3" />
                </div>
                <div className="container hero-content">
                    <div className="hero-text animate-fadeInUp">
                        <div className="hero-badge">✈️ Book Smarter, Fly Better</div>
                        <h1 className="hero-title">Find Your Perfect<br /><span className="gradient-text">Flight Deal</span></h1>
                        <p className="hero-subtitle">Search hundreds of airlines and discover the best prices on flights worldwide</p>
                    </div>

                    {/* Search Form */}
                    <div className="search-card glass-card animate-fadeInUp" style={{ animationDelay: '0.15s' }}>
                        <div className="trip-tabs">
                            {['oneway', 'roundtrip'].map(t => (
                                <button
                                    key={t}
                                    className={`trip-tab ${form.tripType === t ? 'active' : ''}`}
                                    onClick={() => setForm(p => ({ ...p, tripType: t }))}
                                >
                                    {t === 'oneway' ? '→ One Way' : '⇄ Round Trip'}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={handleSearch} className="search-form">
                            <div className="search-row">
                                <AirportInput
                                    label="From"
                                    value={form.origin}
                                    onChange={(a) => setForm(p => ({ ...p, origin: a }))}
                                    placeholder="City or airport"
                                />
                                <button type="button" className="swap-btn" onClick={() => setForm(p => ({ ...p, origin: p.destination, destination: p.origin }))}>⇄</button>
                                <AirportInput
                                    label="To"
                                    value={form.destination}
                                    onChange={(a) => setForm(p => ({ ...p, destination: a }))}
                                    placeholder="City or airport"
                                />
                                <div className="form-group">
                                    <label className="form-label">Departure</label>
                                    <input type="date" className="form-input" value={form.date} min={today}
                                        onChange={e => setForm(p => ({ ...p, date: e.target.value }))} required />
                                </div>
                                {form.tripType === 'roundtrip' && (
                                    <div className="form-group">
                                        <label className="form-label">Return</label>
                                        <input type="date" className="form-input" value={form.returnDate} min={form.date}
                                            onChange={e => setForm(p => ({ ...p, returnDate: e.target.value }))} />
                                    </div>
                                )}
                                <div className="form-group">
                                    <label className="form-label">Passengers</label>
                                    <select className="form-select" value={form.passengers} onChange={e => setForm(p => ({ ...p, passengers: +e.target.value }))}>
                                        {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} {n === 1 ? 'Adult' : 'Adults'}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Class</label>
                                    <select className="form-select" value={form.classType} onChange={e => setForm(p => ({ ...p, classType: e.target.value }))}>
                                        <option value="economy">Economy</option>
                                        <option value="business">Business</option>
                                        <option value="first">First Class</option>
                                    </select>
                                </div>
                            </div>
                            <div className="search-action">
                                <button type="submit" className="btn btn-gold btn-lg search-btn">
                                    🔍 Search Flights
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </section>

            {/* Popular Routes */}
            <section className="popular-section container">
                <h2 className="section-title">Popular Routes</h2>
                <p className="section-subtitle">Handpicked deals on trending destinations</p>
                <div className="routes-grid stagger">
                    {POPULAR_ROUTES.map((r, i) => (
                        <div key={i} className="route-card glass-card" onClick={() => fillRoute(r)}>
                            <div className="route-cities">
                                <span className="route-code">{r.from}</span>
                                <span className="route-arrow">✈</span>
                                <span className="route-code">{r.to}</span>
                            </div>
                            <div className="route-names">{r.fromCity} → {r.toCity}</div>
                            <div className="route-price">From {r.price}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section className="features-section container">
                <div className="features-grid stagger">
                    {[
                        { icon: '🔒', title: 'Secure Booking', desc: 'Your payments and data are always protected with bank-grade security.' },
                        { icon: '⚡', title: 'Instant Confirmation', desc: 'Get your booking confirmation in seconds, directly to your email.' },
                        { icon: '💰', title: 'Best Price Guarantee', desc: 'We compare 500+ airlines so you never pay more than you should.' },
                        { icon: '🎧', title: '24/7 Support', desc: 'Our travel experts are always available to help you whenever needed.' },
                    ].map((f, i) => (
                        <div key={i} className="feature-card glass-card">
                            <div className="feature-icon">{f.icon}</div>
                            <h3>{f.title}</h3>
                            <p>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            <footer className="footer">
                <div className="container">
                    <p>© 2026 SkyBook. All rights reserved. | Built with ❤️ for travellers</p>
                </div>
            </footer>
        </div>
    )
}
