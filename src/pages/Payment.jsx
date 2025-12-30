import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import UPIQRCode from '../components/UPIQRCode';

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { booking } = location.state || {};

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [processing, setProcessing] = useState(false);

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>No booking found</p>
      </div>
    );
  }

  const handlePayment = async (e) => {
    e.preventDefault();
    setProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      setProcessing(false);
      // Navigate to success page or back to home
      alert('Payment successful! Thank you for using our service.');
      navigate('/');
    }, 2000);
  };

  const paymentMethods = [
    { id: 'card', name: 'Credit/Debit Card', icon: '💳' },
    { id: 'upi', name: 'UPI', icon: '📱' },
    { id: 'wallet', name: 'Digital Wallet', icon: '👛' },
    { id: 'cash', name: 'Cash', icon: '💵' },
  ];

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div>
            <h1>Complete Payment</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <div className="grid-2">
          {/* Trip Summary */}
          <div className="card">
            <h2>Trip Summary</h2>
            <div>
              <div className="trip-detail">
                <span className="trip-label">From</span>
                <span className="trip-value">{booking.pickupLocation}</span>
              </div>
              <div className="trip-detail">
                <span className="trip-label">To</span>
                <span className="trip-value">{booking.destination}</span>
              </div>
              <div className="trip-detail">
                <span className="trip-label">Distance</span>
                <span className="trip-value">{booking.distance || '5.2 km'}</span>
              </div>
              <div className="trip-detail">
                <span className="trip-label">Duration</span>
                <span className="trip-value">{booking.duration || '15 mins'}</span>
              </div>
              <div className="trip-detail">
                <span className="trip-label">Vehicle</span>
                <span className="trip-value">{booking.type} - {booking.driver}</span>
              </div>
              <hr style={{ margin: '1rem 0', borderColor: '#e5e7eb' }} />
              <div className="trip-detail" style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                <span className="trip-label">Total Amount</span>
                <span className="trip-value" style={{ color: '#059669' }}>₹{booking.price}</span>
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <div className="card">
            <h2>Payment Details</h2>

            {/* Payment Method Selection */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                Select Payment Method
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    className={`payment-method ${paymentMethod === method.id ? 'selected' : ''}`}
                    style={{
                      padding: '0.75rem',
                      border: `2px solid ${paymentMethod === method.id ? '#3b82f6' : '#e5e7eb'}`,
                      borderRadius: '0.375rem',
                      background: paymentMethod === method.id ? '#eff6ff' : 'white',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      transition: 'all 0.2s'
                    }}
                  >
                    <span style={{ fontSize: '1.25rem' }}>{method.icon}</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>{method.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Form */}
            {paymentMethod === 'card' && (
              <form onSubmit={handlePayment}>
                <div className="form-group">
                  <label className="form-label">Card Number</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 '))}
                    maxLength={19}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Expiry Date</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="MM/YY"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value.replace(/\D/g, '').replace(/(\d{2})(?=\d)/g, '$1/'))}
                      maxLength={5}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">CVV</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="123"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                      maxLength={3}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Cardholder Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="John Doe"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={processing}
                    style={{ width: '100%', opacity: processing ? 0.6 : 1 }}
                  >
                    {processing ? 'Processing Payment...' : `Pay ₹${booking.price}`}
                  </button>
                </div>
              </form>
            )}

            {paymentMethod === 'upi' && (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📱</div>
                <h3 style={{ marginBottom: '1rem' }}>UPI Payment</h3>
                <p style={{ marginBottom: '1rem', color: '#6c757d' }}>
                  Scan QR code to pay ₹{booking.price}
                </p>
                <UPIQRCode amount={booking.price} />
                <div style={{ marginTop: '1rem' }}>
                  <p style={{ fontSize: '0.875rem', color: '#6c757d', marginBottom: '1rem' }}>
                    Or enter UPI ID manually
                  </p>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="yourname@upi"
                    style={{ marginBottom: '1rem' }}
                  />
                </div>
                <button
                  onClick={handlePayment}
                  className="btn-primary"
                  disabled={processing}
                  style={{ width: '100%', opacity: processing ? 0.6 : 1 }}
                >
                  {processing ? 'Processing...' : `Pay ₹${booking.price} via UPI`}
                </button>
              </div>
            )}

            {paymentMethod === 'wallet' && (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👛</div>
                <h3 style={{ marginBottom: '1rem' }}>Digital Wallet</h3>
                <p style={{ marginBottom: '1rem', color: '#6c757d' }}>
                  Pay ₹{booking.price} using your digital wallet
                </p>
                <div style={{ marginBottom: '1rem' }}>
                  <select className="form-select" style={{ width: '100%' }}>
                    <option>Paytm</option>
                    <option>PhonePe</option>
                    <option>Google Pay</option>
                    <option>Amazon Pay</option>
                  </select>
                </div>
                <button
                  onClick={handlePayment}
                  className="btn-primary"
                  disabled={processing}
                  style={{ width: '100%', opacity: processing ? 0.6 : 1 }}
                >
                  {processing ? 'Processing...' : `Pay ₹${booking.price}`}
                </button>
              </div>
            )}

            {paymentMethod === 'cash' && (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💵</div>
                <h3 style={{ marginBottom: '1rem' }}>Cash Payment</h3>
                <p style={{ marginBottom: '1rem', color: '#6c757d' }}>
                  Pay ₹{booking.price} in cash to your driver
                </p>
                <div style={{
                  background: '#d1fae5',
                  padding: '1rem',
                  borderRadius: '8px',
                  marginBottom: '1rem',
                  border: '1px solid #a7f3d0'
                }}>
                  <p style={{ fontWeight: '500', color: '#065f46' }}>
                    💡 Please have exact change ready for a smooth transaction.
                  </p>
                </div>
                <button
                  onClick={handlePayment}
                  className="btn-primary"
                  disabled={processing}
                  style={{ width: '100%', opacity: processing ? 0.6 : 1 }}
                >
                  {processing ? 'Confirming...' : 'Confirm Cash Payment'}
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Payment;
