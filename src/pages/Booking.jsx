import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const Booking = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { pickupLocation, destination, availableCabs: initialCabs } = location.state || {};

  const [selectedCab, setSelectedCab] = useState(null);

  // Use cabs from navigation state or fallback to default
  const availableCabs = initialCabs || [
    {
      id: 1,
      type: 'Economy',
      price: 500,
      eta: '10 mins',
      driver: 'John Doe',
      rating: 4.5,
    },
    {
      id: 2,
      type: 'Premium',
      price: 800,
      eta: '8 mins',
      driver: 'Jane Smith',
      rating: 4.8,
    },
    {
      id: 3,
      type: 'SUV',
      price: 1200,
      eta: '12 mins',
      driver: 'Bob Johnson',
      rating: 4.7,
    },
  ];

  const handleBookCab = () => {
    if (!selectedCab) {
      alert('Please select a cab');
      return;
    }
    // Simulate booking
    navigate('/tracking', {
      state: {
        booking: {
          ...selectedCab,
          pickupLocation,
          destination,
          bookingTime: new Date().toISOString(),
        }
      }
    });
  };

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
            <h1>Available Cabs</h1>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="card">
          <div style={{ marginBottom: '1rem' }}>
            <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
              From: {pickupLocation} To: {destination}
            </p>
          </div>

          <div>
            {availableCabs.map((cab) => (
              <div
                key={cab.id}
                className={`cab-option ${selectedCab?.id === cab.id ? 'selected' : ''}`}
                onClick={() => setSelectedCab(cab)}
              >
                <div className="cab-info">
                  <div className="cab-details">
                    <h3>{cab.type}</h3>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                      Driver: {cab.driver} • <span className="cab-rating">⭐ {cab.rating}</span>
                    </p>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>ETA: {cab.eta}</p>
                  </div>
                  <div className="cab-price">
                    ₹{cab.price}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <button
              onClick={handleBookCab}
              disabled={!selectedCab}
              className={`btn-primary ${!selectedCab ? '' : ''}`}
              style={{ opacity: selectedCab ? 1 : 0.5, cursor: selectedCab ? 'pointer' : 'not-allowed' }}
            >
              Book Cab
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Booking;
