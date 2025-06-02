import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const { user } = useAuth();

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/applications');
      setApplications(response.data);
    } catch (error) {
      console.error('Failed to fetch applications:', error);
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
      case 'accepted': return 'green';
      case 'rejected': return 'red';
      default: return 'orange';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 60) return 'green';
    if (score >= 40) return 'orange';
    return 'red';
  };

  if (loading) {
    return <div>Loading applications...</div>;
  }

  return (
    <div>
      <Navbar />
      <div className="applications-container">
        <h2>
          {user.user_type === 'recruiter' ? 'Job Applications' : 'My Applications'}
        </h2>
        
        {applications.length === 0 ? (
          <p>No applications found.</p>
        ) : (
          <div className="applications-grid">
            {applications.map((app) => (
              <div key={app.id} className="application-card">
                <div className="application-header">
                  <h3>{app.job_title}</h3>
                  <span 
                    className="status-badge" 
                    style={{ backgroundColor: getStatusColor(app.status) }}
                  >
                    {app.status.toUpperCase()}
                  </span>
                </div>
                
                <div className="application-details">
                  <p><strong>Company:</strong> {app.company}</p>
                  {user.user_type === 'recruiter' && (
                    <p><strong>Applicant:</strong> {app.student_name}</p>
                  )}
                  <p><strong>Applied:</strong> {new Date(app.applied_at).toLocaleDateString()}</p>
                </div>
                
                <div className="ai-analysis">
                  <h4>AI Analysis</h4>
                  <div className="score-display">
                    <span 
                      className="score-badge"
                      style={{ backgroundColor: getScoreColor(app.ai_score) }}
                    >
                      Score: {app.ai_score}/100
                    </span>
                  </div>
                  
                  <div className="ai-feedback">
                    <h5>Feedback:</h5>
                    <p>{app.ai_feedback}</p>
                  </div>
                </div>
                
                {user.user_type === 'recruiter' && app.status === 'pending' && (
                  <div className="application-actions">
                    <button 
                      onClick={() => updateApplicationStatus(app.id, 'accepted')}
                      className="btn-accept"
                    >
                      Accept
                    </button>
                    <button 
                      onClick={() => updateApplicationStatus(app.id, 'rejected')}
                      className="btn-reject"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Applications;