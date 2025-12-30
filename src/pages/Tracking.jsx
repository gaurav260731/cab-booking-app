import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import GoogleMap from '../components/GoogleMap';

const Tracking = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { booking } = location.state || {};

  const [status, setStatus] = useState('On the way');
  const [startAnimation, setStartAnimation] = useState(false);

  // Start animation after component mounts
  useEffect(() => {
    setStartAnimation(true);
  }, []);

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>No booking found</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-content">
          <div>
            <button
              onClick={() => navigate('/')}
              className="btn-link"
              style={{ marginRight: '1rem' }}
            >
              ← Back to Home
            </button>
            <h1>Track Your Cab</h1>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="grid-2">
          {/* Live Map */}
          <div className="card">
            <h2>Live Map</h2>
            <GoogleMap
              pickupLocation={booking.pickupLocation}
              destinationLocation={booking.destination}
              status={status}
              onStatusChange={setStatus}
              showNearbyCabs={false}
            />
          </div>

          {/* Trip Details */}
          <div className="card">
            <h2>Trip Details</h2>
            <div>
              <div className="trip-detail">
                <span className="trip-label">Status</span>
                <span className="trip-value status-on-way">{status}</span>
              </div>
              <div className="trip-detail">
                <span className="trip-label">Driver</span>
                <span className="trip-value">{booking.driver}</span>
              </div>
              <div className="trip-detail">
                <span className="trip-label">Rating</span>
                <span className="cab-rating">⭐ {booking.rating}</span>
              </div>
              <div className="trip-detail">
                <span className="trip-label">Vehicle</span>
                <span className="trip-value">{booking.type}</span>
              </div>
              <div className="trip-detail">
                <span className="trip-label">From</span>
                <span className="trip-value">{booking.pickupLocation}</span>
              </div>
              <div className="trip-detail">
                <span className="trip-label">To</span>
                <span className="trip-value">{booking.destination}</span>
              </div>
              <div className="trip-detail">
                <span className="trip-label">Fare</span>
                <span className="trip-value">₹{booking.price}</span>
              </div>
              <div className="trip-detail">
                <span className="trip-label">Booking Time</span>
                <span style={{ fontSize: '0.875rem' }}>{new Date(booking.bookingTime).toLocaleString()}</span>
              </div>
            </div>

            {status === 'Arrived' && (
              <div style={{ marginTop: '1.5rem' }}>
                <button
                  onClick={() => navigate('/payment', { state: { booking } })}
                  className="btn-primary"
                  style={{ width: '100%', background: '#059669' }}
                >
                  Proceed to Payment
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Tracking;
