import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ReportList from '../components/ReportList';
import SOSButton from '../components/SOSButton';
import './Dashboard.css';

const Dashboard = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyReports();
  }, []);

  const fetchMyReports = async () => {
    try {
      const response = await reportAPI.getMyReports();
      setReports(response.data.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>My Dashboard</h1>
          <p>Welcome back, {user?.name}!</p>
        </div>
        <button onClick={() => navigate('/report')} className="btn-new-report">
          + New Report
        </button>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>{reports.length}</h3>
          <p>Total Reports</p>
        </div>
        <div className="stat-card">
          <h3>{reports.filter(r => r.status === 'Verified').length}</h3>
          <p>Verified</p>
        </div>
        <div className="stat-card">
          <h3>{user?.credibilityScore}%</h3>
          <p>Credibility Score</p>
        </div>
      </div>

      <div className="dashboard-content">
        <h2>My Reports</h2>
        <ReportList reports={reports} loading={loading} />
      </div>

      <SOSButton />
    </div>
  );
};

export default Dashboard;
