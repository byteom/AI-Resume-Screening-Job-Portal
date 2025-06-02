import React, { useState } from 'react';
import axios from 'axios';

const JobApplication = ({ job, onClose }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) {
      setError('Please select a resume file');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('job_id', job.id);

    try {
      const response = await axios.post('http://localhost:5000/api/apply', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setResult(response.data);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to submit application');
    }
    
    setLoading(false);
  };

  const getRecommendationColor = (recommendation) => {
    if (recommendation === 'Apply') return 'green';
    if (recommendation === 'Update Resume') return 'red';
    return 'orange';
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Apply for {job.title}</h3>
          <button onClick={onClose} className="close-btn">&times;</button>
        </div>
        
        <div className="modal-body">
          {!result ? (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Upload Resume (PDF):</label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  required
                />
              </div>
              
              {error && <div className="error-message">{error}</div>}
              
              <div className="form-actions">
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Analyzing Resume...' : 'Submit Application'}
                </button>
                <button type="button" onClick={onClose} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="ai-result">
              <h4>AI Analysis Result</h4>
              
              <div className="score-section">
                <h5>Compatibility Score: {result.ai_score}/100</h5>
                <div className="score-bar">
                  <div 
                    className="score-fill" 
                    style={{ width: `${result.ai_score}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="recommendation-section">
                <h5 style={{ color: getRecommendationColor(result.recommendation) }}>
                  Recommendation: {result.recommendation}
                </h5>
              </div>
              
              <div className="feedback-section">
                <h5>AI Feedback:</h5>
                <div className="feedback-text">
                  {result.ai_feedback}
                </div>
              </div>
              
              <div className="form-actions">
                {result.can_apply ? (
                  <div>
                    <p className="success-message">
                      🎉 Excellent! Your resume scored {result.ai_score}/100 (above 60 threshold). 
                      Your application has been submitted successfully!
                    </p>
                    <button onClick={onClose} className="btn-primary">
                      Close
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="error-message">
                      ❌ Your resume scored {result.ai_score}/100 (below 60 threshold). 
                      Please update your resume based on the AI feedback above and try again after some time.
                    </p>
                    <div className="improvement-tips">
                      <h5>💡 Tips to improve your score:</h5>
                      <ul>
                        <li>Add relevant skills mentioned in job requirements</li>
                        <li>Include specific achievements and metrics</li>
                        <li>Tailor your experience to match the job description</li>
                        <li>Use keywords from the job posting</li>
                      </ul>
                    </div>
                    <button onClick={onClose} className="btn-secondary">
                      Close and Improve Resume
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobApplication;