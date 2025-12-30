import React, { useState, useEffect, useRef } from 'react';

const LiveMap = ({
  pickupLocation,
  destinationLocation,
  status,
  onStatusChange,
  nearbyCabs = [],
  showNearbyCabs = false
}) => {
  const [cabPosition, setCabPosition] = useState({ x: 20, y: 20 }); // Starting position (pickup location)
  const [eta, setEta] = useState(600); // 10 minutes in seconds
  const intervalRef = useRef(null);
  const etaIntervalRef = useRef(null);

  // Generate random positions for nearby cabs
  const [nearbyCabPositions] = useState(() =>
    nearbyCabs.map(() => ({
      x: 20 + (Math.random() - 0.5) * 40, // Random position around pickup
      y: 20 + (Math.random() - 0.5) * 40,
    }))
  );

  // Calculate destination position based on locations
  const getDestinationPosition = (pickup, destination) => {
    // Simple position calculation based on location names
    if (pickup.includes('MG Road') && destination.includes('Koramangala')) {
      return { x: 60, y: 40 };
    } else if (pickup.includes('Connaught Place') && destination.includes('Karol Bagh')) {
      return { x: 70, y: 30 };
    } else if (pickup.includes('Whitefield') && destination.includes('Electronic City')) {
      return { x: 80, y: 50 };
    } else if (pickup.includes('Dwarka') && destination.includes('Rohini')) {
      return { x: 50, y: 60 };
    }
    // Default position
    return { x: 80, y: 60 };
  };

  const destinationPos = getDestinationPosition(pickupLocation, destinationLocation);

  useEffect(() => {
    // Start cab movement immediately when component mounts
    intervalRef.current = setInterval(() => {
      setCabPosition((prevPos) => {
        const dx = destinationPos.x - prevPos.x;
        const dy = destinationPos.y - prevPos.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 2) {
          // Cab has arrived
          onStatusChange('Arrived');
          return prevPos;
        }

        // Move towards destination
        const speed = 0.3; // Adjust speed as needed for smoother movement
        const newX = prevPos.x + (dx / distance) * speed;
        const newY = prevPos.y + (dy / distance) * speed;

        return { x: newX, y: newY };
      });
    }, 100); // Update every 100ms for smooth animation

    // Start ETA countdown
    etaIntervalRef.current = setInterval(() => {
      setEta((prevEta) => {
        if (prevEta <= 60 && status === 'On the way') {
          onStatusChange('Arriving soon');
        }
        if (prevEta <= 1) {
          onStatusChange('Arrived');
          return 0;
        }
        return prevEta - 1;
      });
    }, 1000); // Update every second

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (etaIntervalRef.current) {
        clearInterval(etaIntervalRef.current);
      }
    };
  }, [destinationPos, onStatusChange, status]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getRouteLine = () => {
    const pickupPos = { x: 20, y: 20 }; // Fixed pickup position
    const dx = destinationPos.x - pickupPos.x;
    const dy = destinationPos.y - pickupPos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);

    return {
      width: `${distance}%`,
      transform: `rotate(${angle}deg)`,
      left: `${Math.min(pickupPos.x, destinationPos.x)}%`,
      top: `${Math.min(pickupPos.y, destinationPos.y)}%`,
      transformOrigin: 'left center',
    };
  };

  return (
    <div className="live-map">
      <div className="map-background"></div>

      {/* Route Line */}
      <div
        className="route-line"
        style={getRouteLine()}
      ></div>

      {/* Pickup Marker */}
      <div
        className="pickup-marker"
        style={{
          left: `20%`,
          top: `20%`,
        }}
        title="Pickup Location"
      ></div>

      {/* Destination Marker */}
      <div
        className="destination-marker"
        style={{
          left: `${destinationPos.x}%`,
          top: `${destinationPos.y}%`,
        }}
        title="Destination"
      ></div>

      {/* Nearby Cabs (when showing nearby cabs) */}
      {showNearbyCabs && nearbyCabPositions.map((pos, index) => (
        <div
          key={`nearby-${index}`}
          className="nearby-cab-marker"
          style={{
            left: `${pos.x}%`,
            top: `${pos.y}%`,
          }}
          title={`Nearby Cab - ${nearbyCabs[index]?.type || 'Cab'} - ₹${nearbyCabs[index]?.price || 'N/A'}`}
        >
          🚕
        </div>
      ))}

      {/* Moving Cab (only show when tracking a specific booking) */}
      {!showNearbyCabs && (
        <div
          className="cab-marker"
          style={{
            left: `${cabPosition.x}%`,
            top: `${cabPosition.y}%`,
          }}
          title="Your Cab"
        ></div>
      )}

      {/* ETA Display (only show when tracking) */}
      {!showNearbyCabs && (
        <div className="eta-display">
          ETA: {formatTime(eta)}
        </div>
      )}

      {/* Status Indicator (only show when tracking) */}
      {!showNearbyCabs && (
        <div style={{
          position: 'absolute',
          bottom: '10px',
          left: '10px',
          background: 'rgba(255, 255, 255, 0.9)',
          padding: '0.5rem',
          borderRadius: '0.375rem',
          fontWeight: 'bold',
          color: status === 'On the way' ? '#059669' : status === 'Arriving soon' ? '#f59e0b' : '#dc2626'
        }}>
          Status: {status}
        </div>
      )}
    </div>
  );
};

export default LiveMap;
