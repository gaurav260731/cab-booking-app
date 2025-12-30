import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

const UPIQRCode = ({ amount, merchantName = 'CabBooking Service', merchantId = 'shanygaurav@okaxis' }) => {
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  useEffect(() => {
    // Generate UPI payment URL
    const upiUrl = `upi://pay?pa=${merchantId}&pn=${encodeURIComponent(merchantName)}&am=${amount}&cu=INR&tn=${encodeURIComponent('Cab Booking Payment')}`;

    // Generate QR code
    QRCode.toDataURL(upiUrl, {
      width: 150,
      height: 150,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    })
      .then(url => {
        setQrCodeUrl(url);
      })
      .catch(err => {
        console.error('Error generating QR code:', err);
      });
  }, [amount, merchantName, merchantId]);

  return (
    <div style={{ textAlign: 'center' }}>
      {qrCodeUrl ? (
        <img
          src={qrCodeUrl}
          alt={`UPI QR Code for ₹${amount}`}
          style={{
            width: '150px',
            height: '150px',
            borderRadius: '8px',
            border: '1px solid #e5e7eb'
          }}
        />
      ) : (
        <div style={{
          width: '150px',
          height: '150px',
          background: '#f3f4f6',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid #e5e7eb'
        }}>
          <span>Loading QR...</span>
        </div>
      )}
      <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#6c757d' }}>
        Scan with any UPI app
      </p>
    </div>
  );
};

export default UPIQRCode;
