import React from 'react';
import { useNavigate } from 'react-router-dom';
import './SOSButton.css';

const SOSButton = () => {
  const navigate = useNavigate();

  const handleSOS = () => {
    navigate('/report-sos');
  };

  return (
    <button className="sos-button" onClick={handleSOS} title="Emergency SOS Report">
      <span className="sos-icon">🚨</span>
      <span className="sos-text">SOS</span>
    </button>
  );
};

export default SOSButton;
