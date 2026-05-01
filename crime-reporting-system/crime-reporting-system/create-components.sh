#!/bin/bash

# This script creates all remaining files for the Crime Reporting System

cd /home/claude/crime-reporting-system

# Create remaining component files
cat > frontend/src/components/SOSButton.js << 'EOF'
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
EOF

cat > frontend/src/components/SOSButton.css << 'EOF'
.sos-button {
  position: fixed;
  bottom: 30px;
  right: 30px;
  background: linear-gradient(135deg, #ff4444 0%, #cc0000 100%);
  color: white;
  border: none;
  border-radius: 50%;
  width: 80px;
  height: 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(255, 0, 0, 0.4);
  animation: pulse 2s infinite;
  z-index: 999;
}

.sos-button:hover {
  transform: scale(1.1);
}

.sos-icon {
  font-size: 2rem;
}

.sos-text {
  font-size: 0.8rem;
  font-weight: bold;
  margin-top: 2px;
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 4px 15px rgba(255, 0, 0, 0.4);
  }
  50% {
    box-shadow: 0 6px 25px rgba(255, 0, 0, 0.7);
  }
}
EOF

# Create ReportList component
cat > frontend/src/components/ReportList.js << 'EOF'
import React from 'react';
import { useNavigate } from 'react-router-dom';
import './ReportList.css';

const ReportList = ({ reports, loading }) => {
  const navigate = useNavigate();

  const getStatusColor = (status) => {
    const colors = {
      'Submitted': '#ffa500',
      'Under Review': '#3498db',
      'Verified': '#2ecc71',
      'Action Taken': '#9b59b6',
      'Closed': '#95a5a6',
      'Rejected': '#e74c3c'
    };
    return colors[status] || '#95a5a6';
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      'Low': { color: '#95a5a6', icon: '●' },
      'Medium': { color: '#f39c12', icon: '●●' },
      'High': { color: '#e74c3c', icon: '●●●' },
      'Emergency': { color: '#c0392b', icon: '🚨' }
    };
    return badges[priority] || badges['Low'];
  };

  if (loading) {
    return <div className="loading">Loading reports...</div>;
  }

  if (!reports || reports.length === 0) {
    return <div className="no-reports">No reports found</div>;
  }

  return (
    <div className="report-list">
      {reports.map((report) => (
        <div 
          key={report._id} 
          className="report-card"
          onClick={() => navigate(`/report/${report._id}`)}
        >
          <div className="report-header">
            <h3>{report.title}</h3>
            <span 
              className="status-badge"
              style={{ background: getStatusColor(report.status) }}
            >
              {report.status}
            </span>
          </div>

          <div className="report-details">
            <div className="detail-item">
              <strong>Type:</strong> {report.crimeType}
            </div>
            <div className="detail-item">
              <strong>Priority:</strong> 
              <span style={{ color: getPriorityBadge(report.priority).color }}>
                {getPriorityBadge(report.priority).icon} {report.priority}
              </span>
            </div>
            <div className="detail-item">
              <strong>Location:</strong> {report.location.address}
            </div>
            <div className="detail-item">
              <strong>Reported:</strong> {new Date(report.createdAt).toLocaleDateString()}
            </div>
          </div>

          <div className="report-footer">
            <div className="credibility">
              Credibility: {report.credibilityScore}%
            </div>
            {report.isSOS && <span className="sos-tag">🚨 SOS</span>}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ReportList;
EOF

cat > frontend/src/components/ReportList.css << 'EOF'
.report-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
  padding: 1rem;
}

.report-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s;
}

.report-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 1rem;
  gap: 1rem;
}

.report-header h3 {
  margin: 0;
  font-size: 1.1rem;
  color: #333;
  flex: 1;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  color: white;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
}

.report-details {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.detail-item {
  color: #666;
}

.detail-item strong {
  color: #333;
}

.report-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

.credibility {
  font-size: 0.85rem;
  color: #667eea;
  font-weight: 600;
}

.sos-tag {
  background: #ff4444;
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: bold;
}

.loading, .no-reports {
  text-align: center;
  padding: 3rem;
  color: #666;
  font-size: 1.1rem;
}

@media (max-width: 768px) {
  .report-list {
    grid-template-columns: 1fr;
  }
}
EOF

echo "✅ All component files created successfully!"
