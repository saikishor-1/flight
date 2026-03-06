import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { paymentAPI } from '../api'
import toast from 'react-hot-toast'
import './PaymentPage.css'

const METHODS = [
    { id: 'card', label: '💳 Credit / Debit Card', icon: '💳' },
    { id: 'upi', label: '📱 UPI', icon: '📱' },
    { id: 'netbanking', label: '🏦 Net Banking', icon: '🏦' },
    { id: 'wallet', label: '👛 Wallet', icon: '👛' },
]

export default function PaymentPage() {
    const navigate = useNavigate()
    const { state } = useLocation()
    const { booking, flight } = state || {}

    const [method, setMethod] = useState('card')
    const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' })
    const [upi, setUpi] = useState('')
    const [loading, setLoading] = useState(false)

    if (!booking) { navigate('/'); return null }

    const handlePay = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            const res = await paymentAPI.pay({
                booking_id: booking.id,
                payment_method: method,
                card_last_four: card.number.slice(-4) || '0000',
            })
            toast.success('Payment successful! 🎉')
            navigate('/booking-confirmation', { state: { booking: res.data.booking, transaction_id: res.data.transaction_id } })
        } catch (err) {
            toast.error(err.response?.data?.error || 'Payment failed. Try again.')
        } finally {
            setLoading(false)
        }
    }

    const amount = Number(booking.total_price).toLocaleString('en-IN')

    return (
        <div className="payment-page page">
            <div className="container">
                <div className="payment-header">
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>← Back</button>
                    <div>
                        <h1 className="section-title">Secure Payment</h1>
                        <p className="section-subtitle">Booking #{booking.booking_ref}</p>
                    </div>
                </div>

                <div className="payment-layout">
                    <form className="payment-form" onSubmit={handlePay}>
                        {/* Payment Methods */}
                        <div className="glass-card payment-section">
                            <h3 className="payment-section-title">Payment Method</h3>
                            <div className="payment-methods">
                                {METHODS.map(m => (
                                    <label key={m.id} className={`method-option ${method === m.id ? 'active' : ''}`}>
                                        <input type="radio" name="method" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} />
                                        <span className="method-label">{m.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Card Form */}
                        {method === 'card' && (
                            <div className="glass-card payment-section animate-fadeIn">
                                <h3 className="payment-section-title">Card Details</h3>
                                <div className="card-visual">
                                    <div className="card-chip">💳</div>
                                    <div className="card-number-display">{card.number ? card.number.replace(/(.{4})/g, '$1 ').trim() : '•••• •••• •••• ••••'}</div>
                                    <div className="card-footer-display">
                                        <span>{card.name || 'CARD HOLDER'}</span>
                                        <span>{card.expiry || 'MM/YY'}</span>
                                    </div>
                                </div>
                                <div className="card-fields grid-2">
                                    <div className="form-group" style={{ gridColumn: '1/-1' }}>
                                        <label className="form-label">Card Number</label>
                                        <input type="text" className="form-input" placeholder="1234 5678 9012 3456"
                                            maxLength={19} value={card.number}
                                            onChange={e => setCard(p => ({ ...p, number: e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim() }))}
                                            required />
                                    </div>
                                    <div className="form-group" style={{ gridColumn: '1/-1' }}>
                                        <label className="form-label">Cardholder Name</label>
                                        <input type="text" className="form-input" placeholder="Name on card"
                                            value={card.name} onChange={e => setCard(p => ({ ...p, name: e.target.value.toUpperCase() }))} required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Expiry Date</label>
                                        <input type="text" className="form-input" placeholder="MM/YY" maxLength={5}
                                            value={card.expiry} onChange={e => setCard(p => ({ ...p, expiry: e.target.value }))} required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">CVV</label>
                                        <input type="password" className="form-input" placeholder="•••" maxLength={4}
                                            value={card.cvv} onChange={e => setCard(p => ({ ...p, cvv: e.target.value.replace(/\D/g, '') }))} required />
                                    </div>
                                </div>
                            </div>
                        )}

                        {method === 'upi' && (
                            <div className="glass-card payment-section animate-fadeIn">
                                <h3 className="payment-section-title">UPI Details</h3>
                                <div className="form-group">
                                    <label className="form-label">UPI ID</label>
                                    <input type="text" className="form-input" placeholder="yourname@upi"
                                        value={upi} onChange={e => setUpi(e.target.value)} required />
                                </div>
                            </div>
                        )}

                        {(method === 'netbanking' || method === 'wallet') && (
                            <div className="glass-card payment-section animate-fadeIn">
                                <div className="mock-method-info">
                                    <div className="mock-icon">{method === 'netbanking' ? '🏦' : '👛'}</div>
                                    <p>This is a simulated payment. Click <strong>"Pay Now"</strong> to complete your booking.</p>
                                </div>
                            </div>
                        )}

                        <button type="submit" className="btn btn-gold btn-full btn-lg" disabled={loading}>
                            {loading ? (
                                <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Processing Payment...</>
                            ) : (
                                `🔒 Pay ₹${amount} Now`
                            )}
                        </button>
                        <p className="secure-note">🔒 Your payment is protected with 256-bit SSL encryption</p>
                    </form>

                    <aside className="payment-summary glass-card">
                        <h3>Order Summary</h3>
                        <div className="order-flight">
                            <div className="order-airline">{booking.flight?.airline}</div>
                            <div className="order-route">{booking.flight?.origin?.city} → {booking.flight?.destination?.city}</div>
                            <div className="order-ref">Ref: {booking.booking_ref}</div>
                        </div>
                        <div className="divider" />
                        <div className="fare-row"><span>Base Fare</span><span>₹{amount}</span></div>
                        <div className="fare-row"><span>Convenience Fee</span><span>₹99</span></div>
                        <div className="divider" />
                        <div className="fare-row total">
                            <span>Total</span>
                            <span>₹{(Number(booking.total_price) + 99).toLocaleString('en-IN')}</span>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    )
}
