import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { reportAPI } from '../services/api';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { toast } from 'react-toastify';
import './ReportDetails.css';

const ReportDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  

  const fetchReport = async () => {
    try {
      const response = await reportAPI.getById(id);
      setReport(response.data.data);
    } catch (error) {
      toast.error('Failed to load report');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading report details...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="error-container">
        <span className="error-icon">⚠️</span>
        <h2>Report Not Found</h2>
        <button onClick={() => navigate(-1)} className="btn-back">Go Back</button>
      </div>
    );
  }

  const getStatusColor = (status) => {
    const colors = {
      'Submitted': '#f59e0b',
      'Under Review': '#3b82f6',
      'Verified': '#10b981',
      'Action Taken': '#8b5cf6',
      'Closed': '#6b7280',
      'Rejected': '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'Low': '#10b981',
      'Medium': '#f59e0b',
      'High': '#ef4444',
      'Emergency': '#dc2626'
    };
    return colors[priority] || '#6b7280';
  };

  return (
    <div className="report-details-container">
      {/* Header Section */}
      <div className="report-header">
        <button onClick={() => navigate(-1)} className="back-button">
          <span className="back-icon">←</span>
          Back
        </button>
        
        <div className="header-badges">
          {report.isSOS && (
            <div className="sos-badge">
              <span className="badge-icon">🚨</span>
              SOS EMERGENCY
            </div>
          )}
        </div>
      </div>

      {/* Title Card */}
      <div className="title-card glass-effect">
        <div className="title-content">
          <h1 className="report-title">{report.title}</h1>
          <div className="report-meta">
            <span className="report-id">
              <span className="meta-icon">🔖</span>
              ID: {report._id.slice(-8).toUpperCase()}
            </span>
            <span className="report-date">
              <span className="meta-icon">📅</span>
              {new Date(report.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </span>
          </div>
        </div>
        
        <div className="status-badges">
          <div className="status-badge" style={{ background: getStatusColor(report.status) }}>
            <span className="badge-dot"></span>
            {report.status}
          </div>
          <div className="priority-badge" style={{ background: getPriorityColor(report.priority) }}>
            {report.priority}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="content-grid">
        {/* Left Column */}
        <div className="left-column">
          {/* Crime Details Card */}
          <div className="detail-card glass-effect">
            <div className="card-header">
              <span className="card-icon">🔍</span>
              <h2>Crime Details</h2>
            </div>
            
            <div className="detail-item">
              <label>Crime Type</label>
              <div className="crime-type-badge">
                {report.crimeType}
              </div>
            </div>

            <div className="detail-item">
              <label>Description</label>
              <p className="description-text">{report.description}</p>
            </div>

            <div className="detail-item">
              <label>Incident Date & Time</label>
              <p className="datetime-text">
                <span className="icon">🕐</span>
                {new Date(report.incidentDate).toLocaleString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>

            {report.witnesses && (
              <div className="detail-item">
                <label>Witnesses</label>
                <p className="witness-text">
                  <span className="icon">👥</span>
                  {report.witnesses}
                </p>
              </div>
            )}
          </div>

          {/* Evidence Card */}
          {report.media && report.media.length > 0 && (
            <div className="detail-card glass-effect">
              <div className="card-header">
                <span className="card-icon">📸</span>
                <h2>Evidence ({report.media.length})</h2>
              </div>
              
              <div className="evidence-grid">
                {report.media.map((item, index) => (
                  <div key={index} className="evidence-item">
                    {item.type === 'image' ? (
                      <img src={item.url} alt={`Evidence ${index + 1}`} />
                    ) : (
                      <video src={item.url} controls />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="right-column">
          {/* Location Card */}
          <div className="detail-card glass-effect">
            <div className="card-header">
              <span className="card-icon">📍</span>
              <h2>Location & Map</h2>
            </div>
            
            <div className="location-info">
              <p className="address-text">{report.location.address}</p>
            </div>

            <div className="map-container">
              <MapContainer
                center={[report.location.coordinates[1], report.location.coordinates[0]]}
                zoom={15}
                style={{ height: '300px', width: '100%', borderRadius: '12px' }}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[report.location.coordinates[1], report.location.coordinates[0]]} />
              </MapContainer>
            </div>
          </div>

          {/* Stats Card */}
          <div className="detail-card glass-effect">
            <div className="card-header">
              <span className="card-icon">📊</span>
              <h2>Report Statistics</h2>
            </div>
            
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-value">{report.credibilityScore}%</div>
                <div className="stat-label">Credibility</div>
                <div className="stat-bar">
                  <div 
                    className="stat-fill" 
                    style={{ width: `${report.credibilityScore}%` }}
                  ></div>
                </div>
              </div>

              <div className="stat-item">
                <div className="stat-value">{report.priority}</div>
                <div className="stat-label">Priority Level</div>
              </div>

              <div className="stat-item">
                <div className="stat-value">
                  {report.isAnonymous ? 'Anonymous' : 'Identified'}
                </div>
                <div className="stat-label">Reporter Type</div>
              </div>
            </div>
          </div>

          {/* Timeline Card */}
          {report.statusHistory && report.statusHistory.length > 0 && (
            <div className="detail-card glass-effect">
              <div className="card-header">
                <span className="card-icon">⏱️</span>
                <h2>Status Timeline</h2>
              </div>
              
              <div className="timeline">
                {report.statusHistory.map((history, index) => (
                  <div key={index} className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <div className="timeline-status">{history.status}</div>
                      <div className="timeline-date">
                        {new Date(history.updatedAt).toLocaleDateString()}
                      </div>
                      {history.notes && (
                        <div className="timeline-notes">{history.notes}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportDetails;