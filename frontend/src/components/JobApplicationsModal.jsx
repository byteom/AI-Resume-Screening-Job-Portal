import React, { useState, useEffect } from 'react';
import axios from 'axios';

const JobApplicationsModal = ({ job, onClose }) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobDetails, setJobDetails] = useState(null);

  useEffect(() => {
    fetchJobApplications();
  }, [job.id]);

  const fetchJobApplications = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/jobs/${job.id}/applications`);
      setApplications(response.data.applications);
      setJobDetails(response.data.job);
    } catch (error) {
      console.error('Failed to fetch job applications:', error);
    }
    setLoading(false);
  };

  const updateApplicationStatus = async (appId, status) => {
    try {
      await axios.put(`http://localhost:5000/api/applications/${appId}/status`, {
        status
      });
      
      // Update local state
      setApplications(applications.map(app => 
        app.id === appId ? { ...app, status } : app
      ));
    } catch (error) {
      console.error('Failed to update application status:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted': return '#27ae60';
      case 'rejected': return '#e74c3c';
      default: return '#f39c12';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#27ae60';
    if (score >= 60) return '#2ecc71';
    if (score >= 40) return '#f39c12';
    return '#e74c3c';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  if (loading) {
    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <div className="loading">Loading applications...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content applications-modal">
        <div className="modal-header">
          <div>
            <h3>Applications for: {jobDetails?.title}</h3>
            <p className="job-meta">{jobDetails?.company} - {jobDetails?.location}</p>
          </div>
          <button onClick={onClose} className="close-btn">&times;</button>
        </div>
        
        <div className="modal-body">
          {applications.length === 0 ? (
            <p>No applications received for this job yet.</p>
          ) : (
            <div className="applications-list">
              <div className="applications-summary">
                <p><strong>Total Applications:</strong> {applications.length}</p>
                <div className="status-summary">
                  <span className="status-count pending">
                    Pending: {applications.filter(app => app.status === 'pending').length}
                  </span>
                  <span className="status-count accepted">
                    Accepted: {applications.filter(app => app.status === 'accepted').length}
                  </span>
                  <span className="status-count rejected">
                    Rejected: {applications.filter(app => app.status === 'rejected').length}
                  </span>
                </div>
              </div>

              {applications.map((app) => (
                <div key={app.id} className="application-item">
                  <div className="application-header">
                    <div className="applicant-info">
                      <h4>{app.student_name}</h4>
                      <p className="applicant-email">{app.student_email}</p>
                      <p className="applied-date">
                        Applied: {new Date(app.applied_at).toLocaleDateString()}
                      </p>
                    </div>
                    
                    <div className="application-score">
                      <div 
                        className="score-badge large"
                        style={{ backgroundColor: getScoreColor(app.ai_score) }}
                      >
                        {app.ai_score}/100
                      </div>
                      <span className="score-label">
                        {getScoreLabel(app.ai_score)}
                      </span>
                    </div>

                    <div className="application-status">
                      <span 
                        className="status-badge"
                        style={{ backgroundColor: getStatusColor(app.status) }}
                      >
                        {app.status.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="ai-feedback-section">
                    <h5>AI Analysis:</h5>
                    <div className="ai-feedback-text">
                      {app.ai_feedback}
                    </div>
                  </div>

                  {app.status === 'pending' && (
                    <div className="application-actions">
                      <button 
                        onClick={() => updateApplicationStatus(app.id, 'accepted')}
                        className="btn-accept"
                      >
                        ✅ Accept
                      </button>
                      <button 
                        onClick={() => updateApplicationStatus(app.id, 'rejected')}
                        className="btn-reject"
                      >
                        ❌ Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobApplicationsModal;