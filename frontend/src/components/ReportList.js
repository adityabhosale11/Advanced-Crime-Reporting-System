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
