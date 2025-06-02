import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';
import JobApplication from './JobApplication';

const JobList = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showApplication, setShowApplication] = useState(false);
  
  const { user } = useAuth();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/jobs');
      setJobs(response.data);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    }
    setLoading(false);
  };

  const handleApplyClick = (job) => {
    setSelectedJob(job);
    setShowApplication(true);
  };

  const handleApplicationClose = () => {
    setShowApplication(false);
    setSelectedJob(null);
  };

  if (loading) {
    return <div>Loading jobs...</div>;
  }

  return (
    <div>
      <Navbar />
      <div className="jobs-container">
        <h2>Available Jobs</h2>
        <div className="info-banner">
          <p>💡 <strong>AI Resume Analysis:</strong> Your resume needs to score 60+ to apply for jobs. Get instant feedback to improve your chances!</p>
        </div>
        
        {jobs.length === 0 ? (
          <p>No jobs available at the moment.</p>
        ) : (
          <div className="jobs-grid">
            {jobs.map((job) => (
              <div key={job.id} className="job-card">
                <h3>{job.title}</h3>
                <p className="company">{job.company} - {job.location}</p>
                {job.salary && <p className="salary">Salary: {job.salary}</p>}
                
                <div className="job-description">
                  <h4>Description:</h4>
                  <p>{job.description}</p>
                </div>
                
                <div className="job-requirements">
                  <h4>Requirements:</h4>
                  <p>{job.requirements}</p>
                </div>
                
                <div className="job-meta">
                  <p>Posted by: {job.recruiter_name}</p>
                  <p>Posted: {new Date(job.created_at).toLocaleDateString()}</p>
                </div>
                
                {user.user_type === 'student' && (
                  <button 
                    onClick={() => handleApplyClick(job)}
                    className="btn-primary"
                  >
                    Apply Now
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        
        {showApplication && (
          <JobApplication 
            job={selectedJob} 
            onClose={handleApplicationClose}
          />
        )}
      </div>
    </div>
  );
};

export default JobList;