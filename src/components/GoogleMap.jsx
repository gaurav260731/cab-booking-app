import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';

const GoogleMap = ({
  pickupLocation,
  destinationLocation,
  nearbyCabs = [],
  showNearbyCabs = false,
  status,
  onStatusChange,
  center,
  zoom = 14,
  onMapLoad
}) => {
  const [map, setMap] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [directionsRenderer, setDirectionsRenderer] = useState(null);
  const mapRef = useRef(null);

  // Default center (Bangalore)
  const defaultCenter = { lat: 12.9716, lng: 77.5946 };

  // Render function for Google Maps wrapper
  const render = (status) => {
    switch (status) {
      case Status.LOADING:
        return <div>Loading Google Maps...</div>;
      case Status.FAILURE:
        return (
          <div style={{
            padding: '20px',
            textAlign: 'center',
            background: '#f8f9fa',
            border: '1px solid #dee2e6',
            borderRadius: '8px',
            height: '400px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗺️</div>
            <h3 style={{ marginBottom: '1rem', color: '#495057' }}>Google Maps Not Available</h3>
            <p style={{ marginBottom: '1rem', color: '#6c757d' }}>
              To see real maps and get accurate location names, please add your Google Maps API key.
            </p>
            <div style={{
              background: '#e9ecef',
              padding: '1rem',
              borderRadius: '4px',
              fontFamily: 'monospace',
              fontSize: '0.875rem',
              marginBottom: '1rem',
              textAlign: 'left',
              width: '100%',
              maxWidth: '400px'
            }}>
              1. Go to <a href="https://console.cloud.google.com/google/maps-apis" target="_blank" rel="noopener noreferrer" style={{ color: '#007bff' }}>Google Cloud Console</a><br/>
              2. Enable Maps JavaScript API & Places API<br/>
              3. Create an API key<br/>
              4. Add to .env: VITE_GOOGLE_MAPS_API_KEY=your_key
            </div>
            <p style={{ fontSize: '0.875rem', color: '#6c757d' }}>
              The app will work with basic functionality without the API key.
            </p>
          </div>
        );
      case Status.SUCCESS:
        return <MapComponent
          center={center || defaultCenter}
          zoom={zoom}
          onMapLoad={onMapLoad}
          pickupLocation={pickupLocation}
          destinationLocation={destinationLocation}
          nearbyCabs={nearbyCabs}
          showNearbyCabs={showNearbyCabs}
          status={status}
          onStatusChange={onStatusChange}
        />;
    }
  };

  return (
    <div style={{ height: '400px', width: '100%' }}>
      <Wrapper
        apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''}
        render={render}
        libraries={['places', 'geometry']}
      />
    </div>
  );
};

// Internal map component
const MapComponent = ({
  center,
  zoom,
  onMapLoad,
  pickupLocation,
  destinationLocation,
  nearbyCabs,
  showNearbyCabs,
  status,
  onStatusChange
}) => {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [directionsRenderer, setDirectionsRenderer] = useState(null);
  const [movingCarMarker, setMovingCarMarker] = useState(null);
  const animationRef = useRef(null);

  // Initialize map
  useEffect(() => {
    if (mapRef.current && !map) {
      const googleMap = new window.google.maps.Map(mapRef.current, {
        center,
        zoom,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      });

      setMap(googleMap);

      if (onMapLoad) {
        onMapLoad(googleMap);
      }
    }
  }, [center, zoom, onMapLoad]);

  // Update markers when locations change
  useEffect(() => {
    if (!map) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    setMarkers([]);

    const newMarkers = [];

    // Add nearby cabs if showing nearby cabs
    if (showNearbyCabs && nearbyCabs.length > 0) {
      nearbyCabs.forEach((cab, index) => {
        // Generate random positions around the center for demo
        const randomLat = center.lat + (Math.random() - 0.5) * 0.02;
        const randomLng = center.lng + (Math.random() - 0.5) * 0.02;

        const marker = new window.google.maps.Marker({
          position: { lat: randomLat, lng: randomLng },
          map,
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                <circle cx="20" cy="20" r="18" fill="#10b981" stroke="white" stroke-width="3"/>
                <text x="20" y="25" text-anchor="middle" fill="white" font-family="Arial" font-size="16" font-weight="bold">🚕</text>
              </svg>
            `),
            scaledSize: new window.google.maps.Size(40, 40)
          },
          title: `${cab.type} - ₹${cab.price} - ${cab.driver}`
        });

        newMarkers.push(marker);
      });

      // Add user location marker
      const userMarker = new window.google.maps.Marker({
        position: center,
        map,
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="30" height="30" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
              <circle cx="15" cy="15" r="13" fill="#059669" stroke="white" stroke-width="3"/>
              <circle cx="15" cy="15" r="6" fill="white"/>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(30, 30)
        },
        title: 'Your Location'
      });

      newMarkers.push(userMarker);
    } else if (!showNearbyCabs && pickupLocation && destinationLocation) {
      // Tracking mode - add pickup, destination, and moving car
      // Use center as pickup location (current GPS location)
      const pickupPos = center;

      // Try to geocode destination for accurate coordinates
      const geocodeDestination = async () => {
        if (window.google && window.google.maps) {
          const geocoder = new window.google.maps.Geocoder();
          try {
            const result = await new Promise((resolve, reject) => {
              geocoder.geocode({ address: destinationLocation }, (results, status) => {
                if (status === 'OK' && results[0]) {
                  resolve(results[0].geometry.location);
                } else {
                  reject(new Error('Geocoding failed'));
                }
              });
            });
            return { lat: result.lat(), lng: result.lng() };
          } catch (error) {
            console.log('Geocoding failed, using fallback coordinates');
            // Fallback coordinates based on destination keywords
            const destLat = destinationLocation.toLowerCase().includes('delhi') ? 28.6139 :
                           destinationLocation.toLowerCase().includes('whitefield') ? 12.9698 :
                           destinationLocation.toLowerCase().includes('electronic city') ? 12.8399 :
                           destinationLocation.toLowerCase().includes('koramangala') ? 12.9352 :
                           destinationLocation.toLowerCase().includes('indiranagar') ? 12.9783 :
                           destinationLocation.toLowerCase().includes('hsr') ? 12.9081 :
                           destinationLocation.toLowerCase().includes('jayanagar') ? 12.9299 :
                           12.9716; // Default Bangalore

            const destLng = destinationLocation.toLowerCase().includes('delhi') ? 77.2090 :
                           destinationLocation.toLowerCase().includes('whitefield') ? 77.7500 :
                           destinationLocation.toLowerCase().includes('electronic city') ? 77.6774 :
                           destinationLocation.toLowerCase().includes('koramangala') ? 77.6245 :
                           destinationLocation.toLowerCase().includes('indiranagar') ? 77.6408 :
                           destinationLocation.toLowerCase().includes('hsr') ? 77.6476 :
                           destinationLocation.toLowerCase().includes('jayanagar') ? 77.5824 :
                           77.5946; // Default Bangalore

            return { lat: destLat, lng: destLng };
          }
        }
        // Fallback if Google Maps not available
        return { lat: 12.9716, lng: 77.5946 };
      };

      // Set up markers and start animation
      geocodeDestination().then(destinationPos => {
        // Add pickup marker
        const pickupMarker = new window.google.maps.Marker({
          position: pickupPos,
          map,
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="30" height="30" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
                <circle cx="15" cy="15" r="13" fill="#059669" stroke="white" stroke-width="3"/>
                <circle cx="15" cy="15" r="6" fill="white"/>
              </svg>
            `),
            scaledSize: new window.google.maps.Size(30, 30)
          },
          title: 'Pickup Location'
        });

        // Add destination marker
        const destMarker = new window.google.maps.Marker({
          position: destinationPos,
          map,
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="30" height="30" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
                <circle cx="15" cy="15" r="13" fill="#dc2626" stroke="white" stroke-width="3"/>
                <circle cx="15" cy="15" r="6" fill="white"/>
              </svg>
            `),
            scaledSize: new window.google.maps.Size(30, 30)
          },
          title: 'Destination'
        });

        // Add moving car marker
        const carMarker = new window.google.maps.Marker({
          position: pickupPos,
          map,
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                <circle cx="20" cy="20" r="18" fill="#dc2626" stroke="white" stroke-width="3"/>
                <text x="20" y="25" text-anchor="middle" fill="white" font-family="Arial" font-size="16" font-weight="bold">🚗</text>
              </svg>
            `),
            scaledSize: new window.google.maps.Size(40, 40)
          },
          title: 'Your Cab'
        });

        newMarkers.push(pickupMarker, destMarker, carMarker);
        setMovingCarMarker(carMarker);

        // Start car movement animation
        startCarAnimation(pickupPos, destinationPos, carMarker);
      }).catch(error => {
        console.error('Error setting up tracking markers:', error);
        // Fallback: just add pickup marker
        const pickupMarker = new window.google.maps.Marker({
          position: pickupPos,
          map,
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="30" height="30" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
                <circle cx="15" cy="15" r="13" fill="#059669" stroke="white" stroke-width="3"/>
                <circle cx="15" cy="15" r="6" fill="white"/>
              </svg>
            `),
            scaledSize: new window.google.maps.Size(30, 30)
          },
          title: 'Pickup Location'
        });
        newMarkers.push(pickupMarker);
      });

      setMarkers(newMarkers);
    }
  }, [map, nearbyCabs, showNearbyCabs, center, pickupLocation, destinationLocation]);

  // Car animation function
  const startCarAnimation = (startPos, endPos, carMarker) => {
    if (!carMarker || !map) return;

    let step = 0;
    const totalSteps = 100; // Animation steps
    const latDiff = endPos.lat - startPos.lat;
    const lngDiff = endPos.lng - startPos.lng;

    const animate = () => {
      step++;
      const progress = step / totalSteps;

      if (progress >= 1) {
        // Animation complete
        carMarker.setPosition(endPos);
        if (onStatusChange) onStatusChange('Arrived');
        return;
      }

      const currentLat = startPos.lat + (latDiff * progress);
      const currentLng = startPos.lng + (lngDiff * progress);

      carMarker.setPosition({ lat: currentLat, lng: currentLng });

      // Update status based on progress
      if (progress > 0.8 && onStatusChange && status === 'On the way') {
        onStatusChange('Arriving soon');
      }

      animationRef.current = setTimeout(animate, 100); // 100ms intervals
    };

    // Start animation after a short delay
    setTimeout(animate, 1000);
  };

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
      }
    };
  }, []);

  return <div ref={mapRef} style={{ height: '100%', width: '100%' }} />;
};

export default GoogleMap;
