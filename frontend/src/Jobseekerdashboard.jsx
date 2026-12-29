
import { useEffect, useState } from 'react'
import { apiRequest } from './services/api'
import './Jobseekerdashboard.css'
import MyApplications from './MyApplications'
import Profile from './profile'

function JobSeekerDashboard() {
  const [jobs, setJobs] = useState([])
  const [appliedJobs, setAppliedJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedJob, setSelectedJob] = useState(null)
  const [activeTab, setActiveTab] = useState('Home')

  // APPLY JOB
  const handleApply = async (jobId) => {
    try {
      const token = localStorage.getItem('token')

      await apiRequest(
        `/applications/${jobId}`,
        'POST',
        null,
        token
      )

      alert('Application submitted successfully!')
      setAppliedJobs((prev) => [...prev, jobId])
    } catch (error) {
      if (error.message.includes('already applied')) {
        alert('You have already applied for this job!')
      } else {
        alert('Unable to apply: ' + error.message)
      }
    }
  }

  // SAVE JOB
  const handleSaveJob = async (jobId) => {
    try {
      const token = localStorage.getItem('token')

      await apiRequest(
        `/saved-jobs/${jobId}`,
        'POST',
        null,
        token
      )

      alert('Job saved successfully!')
    } catch (error) {
      alert('Unable to save job: ' + error.message)
    }
  }

  // FETCH APPLIED JOBS
  useEffect(() => {
    const fetchAppliedJobs = async () => {
      try {
        const token = localStorage.getItem('token')

        const result = await apiRequest(
          '/applications/my',
          'GET',
          null,
          token
        )

        console.log('My Applications:', result)

        setAppliedJobs(
          result.map((application) => application.jobId)
        )
      } catch (error) {
        console.error('Unable to fetch applied jobs:', error)
      }
    }

    fetchAppliedJobs()
  }, [])

  // SEARCH JOBS
  const filteredJobs = jobs.filter((job) =>
    job.title?.toLowerCase().includes(search.toLowerCase()) ||
    job.company?.toLowerCase().includes(search.toLowerCase()) ||
    job.location?.toLowerCase().includes(search.toLowerCase())
  )

  // FETCH JOBS
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const result = await apiRequest('/jobs')
        setJobs(result || [])
      } catch (error) {
        alert('Unable to load jobs: ' + error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchJobs()
  }, [])

  return (
    <div className="jobseeker-container">

      {/* NAVIGATION BAR */}
      <nav className="seeker-navbar">
        <h2 className="navbar-logo">JobConnect</h2>

        <div className="navbar-links">

          <button
            className={activeTab === 'Home' ? 'active' : ''}
            onClick={() => {
              setActiveTab('Home')
              setSelectedJob(null)
            }}
          >
            Home
          </button>

          <button
            className={activeTab === 'My Jobs' ? 'active' : ''}
            onClick={() => {
              setActiveTab('My Jobs')
              setSelectedJob(null)
            }}
          >
            My Jobs
          </button>

          <button
            className={activeTab === 'Profile' ? 'active' : ''}
            onClick={() => {
              setActiveTab('Profile')
              setSelectedJob(null)
            }}
          >
            Profile
          </button>

        </div>
      </nav>

      {/* HOME TAB */}
      {activeTab === 'Home' && (
        <>
          <div className="jobseeker-header">
            <h1>Job Seeker Dashboard</h1>
            <p>Find your dream job with JobConnect!</p>
          </div>

          <div className="jobs-section">
            <h2>Available Jobs</h2>

            <div className="search-container">
              <input
                type="text"
                placeholder="Search by job title, company or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {loading ? (
              <p>Loading jobs...</p>
            ) : filteredJobs.length === 0 ? (
              <div className="no-jobs">
                <p>No jobs available currently.</p>
              </div>
            ) : (
              <div className="jobs-grid">
                {filteredJobs.map((job) => (
                  <div
                    className="job-card"
                    key={job.id}
                    onClick={() => setSelectedJob(job)}
                    style={{ cursor: 'pointer' }}
                  >
                    <h3>{job.title}</h3>

                    <p className="company-name">
                      Company: {job.company}
                    </p>

                    <p>Location: {job.location}</p>
                    <p>{job.description}</p>

                    <span className="job-type">
                      {job.jobType}
                    </span>

                    <p>Salary: {job.salary}</p>

                    <button
                      className="apply-button"
                      disabled={appliedJobs.includes(job.id)}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleApply(job.id)
                      }}
                    >
                      {appliedJobs.includes(job.id)
                        ? 'Applied'
                        : 'Apply Now'}
                    </button>

                    <button
                      className="apply-button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleSaveJob(job.id)
                      }}
                    >
                      Save Job
                    </button>

                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* MY JOBS TAB */}
      {activeTab === 'My Jobs' && (
        <div className="jobs-section">
          <MyApplications />
        </div>
      )}

      {/* PROFILE TAB */}
      {activeTab === 'Profile' && (
        <div className="jobs-section">
          <Profile />
        </div>
      )}

      {/* JOB DETAILS POPUP */}
      {selectedJob && activeTab === 'Home' && (
        <div
          className="job-popup-overlay"
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="job-popup"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>{selectedJob.title}</h2>

            <p>
              <strong>Company:</strong> {selectedJob.company}
            </p>

            <p>
              <strong>Location:</strong> {selectedJob.location}
            </p>

            <p>
              <strong>Job Type:</strong> {selectedJob.jobType}
            </p>

            <p>
              <strong>Salary:</strong> {selectedJob.salary}
            </p>

            <div className="job-full-description">
              <h3>About This Job</h3>
              <p>{selectedJob.description}</p>
            </div>

            <button
              className="apply-button"
              onClick={() => handleApply(selectedJob.id)}
            >
              Apply Now
            </button>

            <button
              className="apply-button"
              onClick={() => setSelectedJob(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  )
}

export default JobSeekerDashboard
