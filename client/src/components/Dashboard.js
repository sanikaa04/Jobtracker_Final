import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Dashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await axios.get('/api/jobs');
      setJobs(response.data);
    } catch (error) {
      setError('Failed to load jobs');
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateJobStatus = async (jobId, newStatus) => {
    try {
      await axios.put(`/api/jobs/${jobId}`, { status: newStatus });
      fetchJobs(); // Refresh the jobs list
    } catch (error) {
      console.error('Error updating job status:', error);
    }
  };

  const deleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await axios.delete(`/api/jobs/${jobId}`);
        fetchJobs(); // Refresh the jobs list
      } catch (error) {
        console.error('Error deleting job:', error);
      }
    }
  };

  const getStatusCount = (status) => {
    return jobs.filter(job => job.status === status).length;
  };

  const getStatusColor = (status) => {
    const colors = {
      'applied': 'status-applied',
      'interviewing': 'status-interviewing',
      'offered': 'status-offered',
      'rejected': 'status-rejected'
    };
    return colors[status] || 'status-applied';
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading your jobs...</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: 'white', fontSize: '32px', fontWeight: '600' }}>
          Your Job Dashboard
        </h1>
        <Link to="/add-job" className="btn">
          + Add New Job
        </Link>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{jobs.length}</div>
          <div className="stat-label">Total Jobs</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{getStatusCount('applied')}</div>
          <div className="stat-label">Applied</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{getStatusCount('interviewing')}</div>
          <div className="stat-label">Interviewing</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{getStatusCount('offered')}</div>
          <div className="stat-label">Offered</div>
        </div>
      </div>

      {/* Jobs List */}
      <div className="card">
        <h2 style={{ marginBottom: '20px', color: '#333' }}>Your Job Applications</h2>
        
        {jobs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            <p style={{ fontSize: '18px', marginBottom: '20px' }}>No jobs added yet</p>
            <Link to="/add-job" className="btn">
              Add Your First Job
            </Link>
          </div>
        ) : (
          <div>
            {jobs.map(job => (
              <div key={job.id} className="job-card">
                <div className="job-header">
                  <div>
                    <div className="job-title">{job.title}</div>
                    <div className="job-company">{job.company}</div>
                  </div>
                  <div className="job-actions">
                    <select
                      value={job.status}
                      onChange={(e) => updateJobStatus(job.id, e.target.value)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: '1px solid #ddd',
                        fontSize: '12px'
                      }}
                    >
                      <option value="applied">Applied</option>
                      <option value="interviewing">Interviewing</option>
                      <option value="offered">Offered</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    <button
                      onClick={() => deleteJob(job.id)}
                      className="btn btn-small"
                      style={{ background: '#dc3545' }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className={`status-badge ${getStatusColor(job.status)}`}>
                    {job.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard; 