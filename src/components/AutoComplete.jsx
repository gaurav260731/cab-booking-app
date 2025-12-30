import React, { useState, useRef, useEffect } from 'react';

const AutoComplete = ({ value, onChange, placeholder, bounds }) => {
  const [inputValue, setInputValue] = useState(value || '');
  const inputRef = useRef(null);
  const autocompleteRef = useRef(null);

  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  useEffect(() => {
    // Initialize Google Places Autocomplete when component mounts
    if (window.google && inputRef.current && !autocompleteRef.current) {
      const options = {
        types: ['establishment', 'geocode'],
        componentRestrictions: { country: 'in' }, // Restrict to India
        fields: ['formatted_address', 'geometry', 'name'],
      };

      // If bounds provided, restrict to Bangalore area
      if (bounds) {
        options.bounds = bounds;
        options.strictBounds = true;
      }

      autocompleteRef.current = new window.google.maps.places.Autocomplete(
        inputRef.current,
        options
      );

      // Listen for place selection
      autocompleteRef.current.addListener('place_changed', () => {
        const place = autocompleteRef.current.getPlace();
        if (place.formatted_address) {
          setInputValue(place.formatted_address);
          onChange(place.formatted_address);
        }
      });
    }

    return () => {
      // Cleanup autocomplete instance
      if (autocompleteRef.current) {
        window.google.maps.event.clearInstanceListeners(autocompleteRef.current);
        autocompleteRef.current = null;
      }
    };
  }, [bounds, onChange]);

  const handleInputChange = (e) => {
    const input = e.target.value;
    setInputValue(input);
    // Don't call onChange here as Google Places will handle selection
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      inputRef.current?.blur();
    }
  };

  return (
    <div className="autocomplete-container">
      <input
        ref={inputRef}
        type="text"
        className="form-input"
        placeholder={placeholder}
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        autoComplete="off"
      />
    </div>
  );
};

export default AutoComplete;
