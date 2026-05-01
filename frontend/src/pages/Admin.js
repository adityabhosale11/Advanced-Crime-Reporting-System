import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import AdminReportCard from '../pages/AdminReportCard';
import socketService from '../services/socket';
import { toast } from 'react-toastify';
import './Admin.css';

const Admin = () => {
  const [reportIds, setReportIds] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchReports();
    fetchStats();

    const socket = socketService.connect();
    socketService.joinAdmin();

    socketService.onSOSAlert((data) => {
      toast.error('🚨 New SOS Alert Received!', {
        position: 'top-center',
        autoClose: false,
      });
      fetchReports();
    });

    socketService.onReportStatusUpdate(() => {
      fetchReports();
    });

    return () => socketService.disconnect();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await adminAPI.getAllReports();
      // Extract only IDs from the response
      const ids = response.data.data.map(report => report._id);
      setReportIds(ids);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await adminAPI.getStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p className="admin-subtitle">Manage and monitor all crime reports</p>
      </div>

      {stats && (
        <div className="admin-stats">
          <div className="stat-box total">
            <div className="stat-icon">📊</div>
            <h3>{stats.overview.totalReports}</h3>
            <p>Total Reports</p>
          </div>
          <div className="stat-box pending">
            <div className="stat-icon">⏳</div>
            <h3>{stats.overview.pendingReports}</h3>
            <p>Pending</p>
          </div>
          <div className="stat-box verified">
            <div className="stat-icon">✅</div>
            <h3>{stats.overview.verifiedReports}</h3>
            <p>Verified</p>
          </div>
          <div className="stat-box sos">
            <div className="stat-icon">🚨</div>
            <h3>{stats.overview.sosReports}</h3>
            <p>SOS Alerts</p>
          </div>
        </div>
      )}

      <div className="reports-container">
        {loading ? (
          <div className="loading-state">Loading reports...</div>
        ) : reportIds.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📭</span>
            <h3>No reports found</h3>
            <p>There are no reports available.</p>
          </div>
        ) : (
          reportIds.map((reportId) => (
            <AdminReportCard 
              key={reportId} 
              reportId={reportId} 
              onUpdate={fetchReports}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default Admin;