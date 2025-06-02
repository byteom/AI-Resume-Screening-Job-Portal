import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';
import JobApplicationsModal from './JobApplicationsModal';

const RecruiterDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showApplicationsModal, setShowApplicationsModal] = useState(false);
  
  const { user } = useAuth();

  useEffect(() => {
    fetchRecruiterStats();
  }, []);

  const fetchRecruiterStats = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/recruiter/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch recruiter stats:', error);
    }
    setLoading(false);
  };

  const handleViewApplications = (job) => {
    setSelectedJob(job);
    setShowApplicationsModal(true);
  };

  const handleCloseModal = () => {
    setShowApplicationsModal(false);
    setSelectedJob(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted': return '#27ae60';
      case 'rejected': return '#e74c3c';
      default: return '#f39c12';
    }
  };

  if (loading) {
    return <div>Loading dashboard...</div>;
  }

  if (!stats) {
    return <div>Failed to load dashboard data.</div>;
  }

  return (
    <div>
      <Navbar />
      <div className="recruiter-dashboard">
        <h1>Recruiter Dashboard</h1>
        <p className="welcome-text">Welcome back, {user.name}!</p>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-content">
              <h3>{stats.total_jobs}</h3>
              <p>Total Jobs Posted</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📄</div>
            <div className="stat-content">
              <h3>{stats.total_applications}</h3>
              <p>Total Applications</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <h3>{stats.pending_applications}</h3>
              <p>Pending Review</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>{stats.accepted_applications}</h3>
              <p>Accepted</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">❌</div>
            <div className="stat-content">
              <h3>{stats.rejected_applications}</h3>
              <p>Rejected</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-content">
              <h3>{stats.average_ai_score}</h3>
              <p>Avg AI Score</p>
            </div>
          </div>
        </div>

        {/* Jobs Table */}
        <div className="jobs-section">
          <h2>Your Job Postings</h2>
          {stats.jobs.length === 0 ? (
            <p>You haven't posted any jobs yet.</p>
          ) : (
            <div className="jobs-table-container">
              <table className="jobs-table">
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Location</th>
                    <th>Posted Date</th>
                    <th>Applications</th>
                    <th>Pending</th>
                    <th>Accepted</th>
                    <th>Rejected</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.jobs.map((job) => (
                    <tr key={job.id}>
                      <td className="job-title">{job.title}</td>
                      <td>{job.company}</td>
                      <td>{job.location}</td>
                      <td>{new Date(job.created_at).toLocaleDateString()}</td>
                      <td>
                        <span className="application-count">
                          {job.application_count}
                        </span>
                      </td>
                      <td>
                        <span 
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor('pending') }}
                        >
                          {job.pending_count}
                        </span>
                      </td>
                      <td>
                        <span 
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor('accepted') }}
                        >
                          {job.accepted_count}
                        </span>
                      </td>
                      <td>
                        <span 
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor('rejected') }}
                        >
                          {job.rejected_count}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => handleViewApplications(job)}
                          className="btn-view-applications"
                          disabled={job.application_count === 0}
                        >
                          View Applications
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Applications Modal */}
        {showApplicationsModal && selectedJob && (
          <JobApplicationsModal
            job={selectedJob}
            onClose={handleCloseModal}
          />
        )}
      </div>
    </div>
  );
};

export default RecruiterDashboard;