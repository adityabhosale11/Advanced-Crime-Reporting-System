import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI, reportAPI } from '../services/api';
import { toast } from 'react-toastify';
import './AdminReportCard.css';

const AdminReportCard = ({ reportId, onUpdate }) => {
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [updating, setUpdating] = useState(false);

  const statusOptions = [
    { value: 'Submitted', icon: '📝', color: '#f59e0b' },
    { value: 'Under Review', icon: '🔍', color: '#3b82f6' },
    { value: 'Verified', icon: '✅', color: '#10b981' },
    { value: 'Action Taken', icon: '⚡', color: '#8b5cf6' },
    { value: 'Closed', icon: '✔️', color: '#6b7280' },
    { value: 'Rejected', icon: '❌', color: '#ef4444' }
  ];



  const fetchReportDetails = async () => {
    try {
      setLoading(true);
      const response = await reportAPI.getById(reportId);
      setReport(response.data.data);
    } catch (error) {
      console.error('Error fetching report:', error);
      toast.error('Failed to load report details');
    } finally {
      setLoading(false);
    }
  };

    useEffect(() => {
    fetchReportDetails();
  }, [fetchReportDetails]);
  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true);
    try {
      await adminAPI.updateStatus(reportId, {
        status: newStatus,
        notes: `Status updated to ${newStatus} by admin`
      });
      toast.success(`Report ${newStatus.toLowerCase()} successfully!`);
      setShowStatusMenu(false);
      await fetchReportDetails(); // Refresh data
      if (onUpdate) onUpdate();
    } catch (error) {
      toast.error('Failed to update status');
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      try {
        await adminAPI.deleteReport(reportId);
        toast.success('Report deleted successfully');
        if (onUpdate) onUpdate();
      } catch (error) {
        toast.error('Failed to delete report');
      }
    }
  };

  const getStatusColor = (status) => {
    const statusObj = statusOptions.find(s => s.value === status);
    return statusObj?.color || '#6b7280';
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

  if (loading) {
    return (
      <div className="admin-report-card loading-card">
        <div className="loading-shimmer">
          <div className="shimmer-line"></div>
          <div className="shimmer-line"></div>
          <div className="shimmer-line"></div>
        </div>
      </div>
    );
  }

  if (!report) {
    return null;
  }

  return (
    <div className="admin-report-card">
      {/* Card Header */}
      <div className="card-header-admin">
        <div className="header-left">
          <h3 className="report-title-admin" onClick={() => navigate(`/report/${reportId}`)}>
            {report.title || 'Untitled Report'}
          </h3>
          <span className="report-id-admin">ID: {reportId.slice(-8).toUpperCase()}</span>
        </div>
        
        {report.isSOS && (
          <div className="sos-indicator">
            🚨 SOS
          </div>
        )}
      </div>

      {/* Report Info */}
      <div className="card-body-admin">
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Crime Type:</span>
            <span className="crime-type-tag">{report.crimeType || 'Unknown'}</span>
          </div>
          
          <div className="info-item">
            <span className="info-label">Priority:</span>
            <span className="priority-tag" style={{ background: getPriorityColor(report.priority) }}>
              {report.priority || 'N/A'}
            </span>
          </div>
          
          <div className="info-item">
            <span className="info-label">Credibility:</span>
            <div className="credibility-bar">
              <div 
                className="credibility-fill" 
                style={{ width: `${report.credibilityScore || 0}%` }}
              ></div>
              <span className="credibility-text">{report.credibilityScore || 0}%</span>
            </div>
          </div>
          
          <div className="info-item">
            <span className="info-label">Reported:</span>
            <span className="info-value">
              {report.createdAt ? new Date(report.createdAt).toLocaleDateString() : 'N/A'}
            </span>
          </div>
        </div>

        <div className="description-preview">
          <span className="info-label">Description:</span>
          <p>{report.description ? report.description.substring(0, 150) + '...' : 'No description available'}</p>
        </div>

        <div className="location-preview">
          <span className="location-icon">📍</span>
          <span>{report.location?.address ? report.location.address.substring(0, 80) + '...' : 'Location not available'}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="card-actions-admin">
        <div className="status-section">
          <span className="current-status" style={{ background: getStatusColor(report.status) }}>
            {report.status || 'Unknown'}
          </span>
          
          <div className="status-dropdown">
            <button 
              className="change-status-btn"
              onClick={() => setShowStatusMenu(!showStatusMenu)}
              disabled={updating}
            >
              {updating ? 'Updating...' : 'Change Status'}
              <span className="dropdown-arrow">▼</span>
            </button>
            
            {showStatusMenu && (
              <div className="status-menu">
                {statusOptions.map((option) => (
                  <button
                    key={option.value}
                    className="status-option"
                    onClick={() => handleStatusUpdate(option.value)}
                    style={{ borderLeft: `4px solid ${option.color}` }}
                  >
                    <span className="option-icon">{option.icon}</span>
                    {option.value}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="action-buttons">
          <button 
            className="btn-view"
            onClick={() => navigate(`/report/${reportId}`)}
          >
            <span className="btn-icon">👁️</span>
            View Details
          </button>
          
          <button 
            className="btn-verify"
            onClick={() => handleStatusUpdate('Verified')}
            disabled={report.status === 'Verified' || updating}
          >
            <span className="btn-icon">✅</span>
            Verify
          </button>
          
          <button 
            className="btn-close"
            onClick={() => handleStatusUpdate('Closed')}
            disabled={report.status === 'Closed' || updating}
          >
            <span className="btn-icon">✔️</span>
            Close
          </button>
          
          <button 
            className="btn-delete"
            onClick={handleDelete}
          >
            <span className="btn-icon">🗑️</span>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminReportCard;