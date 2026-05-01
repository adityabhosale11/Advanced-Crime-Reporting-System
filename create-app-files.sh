#!/bin/bash

cd /home/claude/crime-reporting-system/frontend/src

# Dashboard Page
cat > pages/Dashboard.js << 'EOF'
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
EOF

cat > pages/Dashboard.css << 'EOF'
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.dashboard-header h1 {
  margin: 0;
  color: #333;
}

.dashboard-header p {
  color: #666;
  margin-top: 0.5rem;
}

.btn-new-report {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s;
}

.btn-new-report:hover {
  transform: translateY(-2px);
}

.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-card h3 {
  font-size: 2.5rem;
  color: #667eea;
  margin: 0;
}

.stat-card p {
  margin-top: 0.5rem;
  color: #666;
}

.dashboard-content h2 {
  margin-bottom: 1.5rem;
  color: #333;
}
EOF

# Admin Dashboard
cat > pages/Admin.js << 'EOF'
import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import ReportList from '../components/ReportList';
import socketService from '../services/socket';
import { toast } from 'react-toastify';
import './Admin.css';

const Admin = () => {
  const [reports, setReports] = useState([]);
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
      setReports(response.data.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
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

  const filteredReports = filter === 'all' 
    ? reports 
    : reports.filter(r => r.status === filter);

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>

      {stats && (
        <div className="admin-stats">
          <div className="stat-box">
            <h3>{stats.overview.totalReports}</h3>
            <p>Total Reports</p>
          </div>
          <div className="stat-box">
            <h3>{stats.overview.pendingReports}</h3>
            <p>Pending</p>
          </div>
          <div className="stat-box">
            <h3>{stats.overview.verifiedReports}</h3>
            <p>Verified</p>
          </div>
          <div className="stat-box">
            <h3>{stats.overview.sosReports}</h3>
            <p>SOS Alerts</p>
          </div>
        </div>
      )}

      <div className="filters">
        <button onClick={() => setFilter('all')} className={filter === 'all' ? 'active' : ''}>
          All
        </button>
        <button onClick={() => setFilter('Submitted')} className={filter === 'Submitted' ? 'active' : ''}>
          Submitted
        </button>
        <button onClick={() => setFilter('Under Review')} className={filter === 'Under Review' ? 'active' : ''}>
          Under Review
        </button>
        <button onClick={() => setFilter('Verified')} className={filter === 'Verified' ? 'active' : ''}>
          Verified
        </button>
      </div>

      <ReportList reports={filteredReports} loading={loading} />
    </div>
  );
};

export default Admin;
EOF

cat > pages/Admin.css << 'EOF'
.admin-dashboard {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.admin-dashboard h1 {
  margin-bottom: 2rem;
  color: #333;
}

.admin-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-box {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-box h3 {
  font-size: 2.5rem;
  color: #667eea;
  margin: 0;
}

.stat-box p {
  margin-top: 0.5rem;
  color: #666;
}

.filters {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.filters button {
  padding: 0.5rem 1.5rem;
  border: 2px solid #667eea;
  background: white;
  color: #667eea;
  border-radius: 25px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

.filters button.active,
.filters button:hover {
  background: #667eea;
  color: white;
}
EOF

# App.js
cat > App.js << 'EOF'
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import ReportForm from './components/ReportForm';
import './App.css';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/report" element={<ReportForm />} />
            <Route path="/report-sos" element={<ReportForm isSOS={true} />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute adminOnly={true}>
                  <Admin />
                </ProtectedRoute>
              } 
            />
          </Routes>
          <ToastContainer position="top-right" autoClose={3000} />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
EOF

# App.css
cat > App.css << 'EOF'
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background: #f5f7fa;
}

.App {
  min-height: 100vh;
}

.loading-screen {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  font-size: 1.5rem;
  color: #667eea;
}

code {
  font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
    monospace;
}
EOF

# index.js
cat > index.js << 'EOF'
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
EOF

# index.css
cat > index.css << 'EOF'
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

code {
  font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
    monospace;
}
EOF

echo "✅ All main application files created successfully!"
