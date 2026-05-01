import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="home-container">
      <section className="hero">
        <h1>🚨 Advanced Citizen Crime Reporting System</h1>
        <p>Report crimes securely, anonymously, and help make your community safer</p>
        <div className="hero-buttons">
          <button onClick={() => navigate('/report')} className="btn-primary">
            Report a Crime
          </button>
          {!isAuthenticated && (
            <button onClick={() => navigate('/login')} className="btn-secondary">
              Login
            </button>
          )}
        </div>
      </section>

      <section className="features">
        <h2>Key Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-icon">🔒</span>
            <h3>Anonymous Reporting</h3>
            <p>Submit reports anonymously to protect your identity</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">📍</span>
            <h3>Location Tracking</h3>
            <p>Automatic GPS-based location detection</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🤖</span>
            <h3>AI Classification</h3>
            <p>Automatic crime type detection using NLP</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">📊</span>
            <h3>Track Progress</h3>
            <p>Real-time updates on your report status</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🚨</span>
            <h3>SOS Emergency</h3>
            <p>Quick emergency reporting for urgent situations</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">📸</span>
            <h3>Evidence Upload</h3>
            <p>Attach photos and videos to your reports</p>
          </div>
        </div>
      </section>

      <section className="stats">
        <h2>Making a Difference</h2>
        <div className="stats-grid">
          <div className="stat-item">
            <h3>1000+</h3>
            <p>Reports Submitted</p>
          </div>
          <div className="stat-item">
            <h3>85%</h3>
            <p>Resolution Rate</p>
          </div>
          <div className="stat-item">
            <h3>24/7</h3>
            <p>Always Available</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
