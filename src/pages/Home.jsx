import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import AutoComplete from '../components/AutoComplete';
import GoogleMap from '../components/GoogleMap';

const Home = () => {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [pickupLocation, setPickupLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [nearbyCabs, setNearbyCabs] = useState([]);
  const [showDestinationInput, setShowDestinationInput] = useState(false);
  const [bangaloreBounds, setBangaloreBounds] = useState(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Create bounds for Bangalore area
  useEffect(() => {
    if (window.google) {
      // Define Bangalore city bounds (approximate)
      const bounds = new window.google.maps.LatLngBounds(
        new window.google.maps.LatLng(12.8, 77.4), // Southwest corner
        new window.google.maps.LatLng(13.1, 77.8)  // Northeast corner
      );
      setBangaloreBounds(bounds);
    }
  }, []);

  // Get user's current location and show nearby cabs
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setCurrentLocation(location);

          // Reverse geocode to get address
          if (window.google && window.google.maps) {
            const geocoder = new window.google.maps.Geocoder();
            const latLng = new window.google.maps.LatLng(location.lat, location.lng);

            geocoder.geocode({ location: latLng }, (results, status) => {
              if (status === 'OK' && results[0]) {
                const address = results[0].formatted_address;
                setPickupLocation(address);

                // Generate nearby cabs based on current location
                const nearbyCabData = [
                  {
                    id: 1,
                    type: 'Economy',
                    price: 150,
                    distance: '0.5 km',
                    eta: '2 mins',
                    driver: 'Rajesh Kumar',
                    rating: 4.5,
                  },
                  {
                    id: 2,
                    type: 'Premium',
                    price: 250,
                    distance: '0.8 km',
                    eta: '3 mins',
                    driver: 'Priya Sharma',
                    rating: 4.8,
                  },
                  {
                    id: 3,
                    type: 'SUV',
                    price: 400,
                    distance: '1.2 km',
                    eta: '5 mins',
                    driver: 'Amit Singh',
                    rating: 4.7,
                  },
                  {
                    id: 4,
                    type: 'Bike',
                    price: 80,
                    distance: '0.3 km',
                    eta: '1 min',
                    driver: 'Vikram Patel',
                    rating: 4.6,
                  },
                ];

                setNearbyCabs(nearbyCabData);
              } else {
                // Fallback if geocoding fails
                setPickupLocation(`${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`);
                const fallbackCabs = [
                  {
                    id: 1,
                    type: 'Economy',
                    price: 150,
                    distance: '0.5 km',
                    eta: '2 mins',
                    driver: 'Rajesh Kumar',
                    rating: 4.5,
                  },
                ];
                setNearbyCabs(fallbackCabs);
              }
            });
          } else {
            // Fallback if Google Maps not loaded
            setPickupLocation(`${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`);
            const fallbackCabs = [
              {
                id: 1,
                type: 'Economy',
                price: 150,
                distance: '0.5 km',
                eta: '2 mins',
                driver: 'Rajesh Kumar',
                rating: 4.5,
              },
            ];
            setNearbyCabs(fallbackCabs);
          }
        },
        (error) => {
          console.error('Error getting location:', error);
          // Fallback to Bangalore center
          const bangaloreLocation = { lat: 12.9716, lng: 77.5946 };
          setCurrentLocation(bangaloreLocation);
          setPickupLocation('Bangalore City Center');
          const fallbackCabs = [
            {
              id: 1,
              type: 'Economy',
              price: 150,
              distance: '0.5 km',
              eta: '2 mins',
              driver: 'Rajesh Kumar',
              rating: 4.5,
            },
            {
              id: 2,
              type: 'Premium',
              price: 250,
              distance: '0.8 km',
              eta: '3 mins',
              driver: 'Priya Sharma',
              rating: 4.8,
            },
          ];
          setNearbyCabs(fallbackCabs);
        }
      );
    } else {
      // Fallback for browsers without geolocation
      const bangaloreLocation = { lat: 12.9716, lng: 77.5946 };
      setCurrentLocation(bangaloreLocation);
      setPickupLocation('Bangalore City Center');
      const fallbackCabs = [
        {
          id: 1,
          type: 'Economy',
          price: 150,
          distance: '0.5 km',
          eta: '2 mins',
          driver: 'Rajesh Kumar',
          rating: 4.5,
        },
      ];
      setNearbyCabs(fallbackCabs);
    }
  }, []);

  const handleDestinationSearch = (e) => {
    e.preventDefault();
    if (!destination) {
      alert('Please enter destination');
      return;
    }

    // Calculate dynamic pricing based on destination keywords
    const availableCabs = nearbyCabs.map(cab => {
      let additionalPrice = 0;
      let additionalTime = 0;

      // Distance-based pricing for Bangalore locations
      const destinationLower = destination.toLowerCase();
      if (destinationLower.includes('whitefield') ||
          destinationLower.includes('marathahalli') ||
          destinationLower.includes('electronic city') ||
          destinationLower.includes('sarjapur')) {
        additionalPrice = 120; // Longer distance areas
        additionalTime = 4;
      } else if (destinationLower.includes('hsr') ||
                 destinationLower.includes('koramangala') ||
                 destinationLower.includes('indiranagar') ||
                 destinationLower.includes('jayanagar') ||
                 destinationLower.includes('jp nagar')) {
        additionalPrice = 60; // Medium distance areas
        additionalTime = 2;
      } else if (destinationLower.includes('mg road') ||
                 destinationLower.includes('brigade road') ||
                 destinationLower.includes('commercial street') ||
                 destinationLower.includes('rajajinagar') ||
                 destinationLower.includes('malleshwaram')) {
        additionalPrice = 30; // Short distance areas
        additionalTime = 1;
      } else {
        additionalPrice = 50; // Default for other areas
        additionalTime = 2;
      }

      return {
        ...cab,
        price: cab.price + additionalPrice,
        eta: `${parseInt(cab.eta) + additionalTime} mins`,
      };
    });

    // Navigate to booking with filtered cabs
    navigate('/booking', {
      state: {
        pickupLocation,
        destination,
        availableCabs
      }
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div>
            <h1>Cab Booking</h1>
          </div>
          <div className="header-user">
            <span>Welcome, {user?.email}</span>
            <button
              onClick={handleLogout}
              className="btn-logout"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* Show nearby cabs first */}
        {nearbyCabs.length > 0 && !showDestinationInput && (
          <div>
            {/* Map showing nearby cabs */}
            <div className="card">
              <h2>Cabs Near You ({pickupLocation})</h2>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
                🟢 Your location • 🚕 Available cabs
              </p>
              <GoogleMap
                center={currentLocation}
                pickupLocation={pickupLocation}
                destinationLocation=""
                nearbyCabs={nearbyCabs}
                showNearbyCabs={true}
              />
            </div>

            {/* Cab list */}
            <div className="card">
              <h2>Available Cabs ({nearbyCabs.length})</h2>

              <div>
                {nearbyCabs.map((cab) => (
                  <div key={cab.id} className="cab-option">
                    <div className="cab-info">
                      <div className="cab-details">
                        <h3>{cab.type}</h3>
                        <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                          Driver: {cab.driver} • <span className="cab-rating">⭐ {cab.rating}</span>
                        </p>
                        <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                          Distance: {cab.distance} • ETA: {cab.eta}
                        </p>
                      </div>
                      <div className="cab-price">
                        ₹{cab.price}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <button
                  onClick={() => setShowDestinationInput(true)}
                  className="btn-primary"
                  style={{ marginRight: '1rem' }}
                >
                  Book a Cab
                </button>
                <button
                  onClick={() => setShowDestinationInput(true)}
                  className="btn-secondary"
                >
                  Enter Destination
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Destination input form */}
        {showDestinationInput && (
          <div className="card">
            <h2>Where would you like to go?</h2>
            <form onSubmit={handleDestinationSearch}>
              <div className="form-group">
                <label className="form-label">
                  From: {pickupLocation}
                </label>
              </div>
              <div className="form-group">
                <label className="form-label">
                  Destination
                </label>
                <AutoComplete
                  value={destination}
                  onChange={setDestination}
                  placeholder="Enter destination location in Bangalore"
                  bounds={bangaloreBounds}
                />
              </div>
              <div className="form-group">
                <button
                  type="submit"
                  className="btn-primary"
                >
                  Search Cabs
                </button>
                <button
                  type="button"
                  onClick={() => setShowDestinationInput(false)}
                  className="btn-secondary"
                  style={{ marginLeft: '1rem' }}
                >
                  Back
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Loading state */}
        {nearbyCabs.length === 0 && (
          <div className="card">
            <h2>Finding Cabs Near You...</h2>
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📍</div>
              <p>Detecting your location and finding nearby cabs...</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
