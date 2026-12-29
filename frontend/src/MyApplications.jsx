
import { useEffect, useState } from 'react'
import { apiRequest } from './services/api'
import './MyApplications.css'

function MyApplications() {
  const [applications, setApplications] = useState([])
  const [savedJobs, setSavedJobs] = useState([])
  const [interviews, setInterviews] = useState([])
  const [archivedApplications, setArchivedApplications] = useState([])

  const [archiveSearch, setArchiveSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [savedLoading, setSavedLoading] = useState(false)
  const [interviewLoading, setInterviewLoading] = useState(false)
  const [archiveLoading, setArchiveLoading] = useState(false)
  const [activeJobTab, setActiveJobTab] = useState('Applied')

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const token = localStorage.getItem('token')
        const result = await apiRequest('/applications/my', 'GET', null, token)
        setApplications(result || [])
      } catch (error) {
        alert('Unable to load applications: ' + error.message)
      } finally {
        setLoading(false)
      }
    }
    fetchApplications()
  }, [])

  useEffect(() => {
    if (activeJobTab !== 'Saved') return

    const fetchSavedJobs = async () => {
      try {
        setSavedLoading(true)
        const token = localStorage.getItem('token')
        const result = await apiRequest('/saved-jobs/my', 'GET', null, token)
        setSavedJobs(result || [])
      } catch (error) {
        alert('Unable to load saved jobs: ' + error.message)
      } finally {
        setSavedLoading(false)
      }
    }
    fetchSavedJobs()
  }, [activeJobTab])

  useEffect(() => {
    if (activeJobTab !== 'Interview') return

    const fetchInterviews = async () => {
      try {
        setInterviewLoading(true)
        const token = localStorage.getItem('token')
        const result = await apiRequest('/interviews/my', 'GET', null, token)
        setInterviews(result || [])
      } catch (error) {
        alert('Unable to load interviews: ' + error.message)
      } finally {
        setInterviewLoading(false)
      }
    }
    fetchInterviews()
  }, [activeJobTab])

  useEffect(() => {
    if (activeJobTab !== 'Archived') return

    const fetchArchivedApplications = async () => {
      try {
        setArchiveLoading(true)
        const token = localStorage.getItem('token')
        const result = await apiRequest('/applications/archived', 'GET', null, token)
        setArchivedApplications(result || [])
      } catch (error) {
        alert('Unable to load archived applications: ' + error.message)
      } finally {
        setArchiveLoading(false)
      }
    }
    fetchArchivedApplications()
  }, [activeJobTab])

  const archiveApplication = async (app) => {
    try {
      const token = localStorage.getItem('token')
      await apiRequest(`/applications/${app.id}/archive`, 'PUT', null, token)

      setApplications(previous =>
        previous.filter(item => String(item.id) !== String(app.id))
      )

      alert('Application archived successfully!')
    } catch (error) {
      alert('Unable to archive application: ' + error.message)
    }
  }

  const restoreApplication = async (appId) => {
    try {
      const token = localStorage.getItem('token')
      await apiRequest(`/applications/${appId}/restore`, 'PUT', null, token)

      setArchivedApplications(previous =>
        previous.filter(item => String(item.id) !== String(appId))
      )

      alert('Application restored successfully!')
    } catch (error) {
      alert('Unable to restore application: ' + error.message)
    }
  }

  const getStatusClass = (status) => {
    if (status === 'ACCEPTED') return 'status-accepted'
    if (status === 'REJECTED') return 'status-rejected'
    return 'status-pending'
  }

  const removeSavedJob = async (jobId) => {
    try {
      const token = localStorage.getItem('token')
      await apiRequest(`/saved-jobs/${jobId}`, 'DELETE', null, token)

      setSavedJobs(previous =>
        previous.filter(item => String(item.job?.id) !== String(jobId))
      )

      alert('Saved job removed successfully')
    } catch (error) {
      alert('Unable to remove saved job: ' + error.message)
    }
  }

  const filteredArchivedApplications = archivedApplications.filter(app => {
    const searchText = archiveSearch.toLowerCase()

    return (
      (app.jobTitle || '').toLowerCase().includes(searchText) ||
      (app.company || '').toLowerCase().includes(searchText) ||
      (app.status || '').toLowerCase().includes(searchText)
    )
  })

  const tabs = [
    { name: 'Applied', icon: '📋', count: applications.length },
    { name: 'Saved', icon: '⭐', count: savedJobs.length },
    { name: 'Interview', icon: '📅', count: interviews.length },
    { name: 'Archived', icon: '📁', count: archivedApplications.length }
  ]

  const renderStatus = (status) => (
    <span className={`application-status ${getStatusClass(status)}`}>
      {status || 'PENDING'}
    </span>
  )

  const renderEmpty = (title, description) => (
    <div className="application-empty">
      <div className="empty-icon">📂</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )

  return (
    <div className="my-applications-page">

      <div className="applications-heading">
        <div>
          <span className="applications-eyebrow">YOUR CAREER JOURNEY</span>
          <h1>My Applications</h1>
          <p>Track your applications and manage your job opportunities.</p>
        </div>
        <div className="applications-heading-icon">💼</div>
      </div>

      <div className="application-tabs">
        {tabs.map(tab => (
          <button
            key={tab.name}
            className={`application-tab ${activeJobTab === tab.name ? 'active' : ''}`}
            onClick={() => setActiveJobTab(tab.name)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span>{tab.name}</span>
            <span className="tab-count">{tab.count}</span>
          </button>
        ))}
      </div>

      {/* APPLIED JOBS */}
      {activeJobTab === 'Applied' && (
        <section className="application-content">
          <div className="content-heading">
            <div>
              <h2>Applied Jobs</h2>
              <p>Jobs you have submitted applications for.</p>
            </div>
            <span className="section-count">{applications.length} Applications</span>
          </div>

          {loading ? (
            <p className="application-message">Loading applications...</p>
          ) : applications.length === 0 ? (
            renderEmpty('No Applications Yet', 'Your applied jobs will appear here.')
          ) : (
            <div className="application-list">
              {applications.map(app => (
                <div className="application-card" key={app.id}>
                  <div className="application-card-top">
                    <div className="company-avatar">
                      {(app.company || 'C').charAt(0).toUpperCase()}
                    </div>
                    <div className="application-job-info">
                      <h3>{app.jobTitle}</h3>
                      <p>{app.company}</p>
                    </div>
                    {renderStatus(app.status)}
                  </div>

                  <div className="application-details">
                    <div>
                      <span>👤</span>
                      <p><small>Applied By</small>{app.applicantName}</p>
                    </div>
                    <div>
                      <span>📅</span>
                      <p>
                        <small>Applied Date</small>
                        {app.appliedAt
                          ? new Date(app.appliedAt).toLocaleDateString()
                          : 'Not available'}
                      </p>
                    </div>
                  </div>

                  <div className="application-card-footer">
                    <span className="application-footer-label">Application Status</span>
                    <button
                      className="archive-button"
                      onClick={() => archiveApplication(app)}
                    >
                      📁 Archive Application
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SAVED JOBS */}
      {activeJobTab === 'Saved' && (
        <section className="application-content">
          <div className="content-heading">
            <div>
              <h2>Saved Jobs</h2>
              <p>Opportunities you have bookmarked.</p>
            </div>
            <span className="section-count">{savedJobs.length} Saved</span>
          </div>

          {savedLoading ? (
            <p className="application-message">Loading saved jobs...</p>
          ) : savedJobs.length === 0 ? (
            renderEmpty('No Saved Jobs', 'Jobs you save will appear here.')
          ) : (
            <div className="application-list">
              {savedJobs.map(item => (
                <div className="application-card" key={item.id}>
                  <div className="application-card-top">
                    <div className="company-avatar">⭐</div>
                    <div className="application-job-info">
                      <h3>{item.job?.title || 'Job title unavailable'}</h3>
                      <p>{item.job?.company || 'Company not available'}</p>
                    </div>
                    <span className="saved-label">SAVED</span>
                  </div>

                  <div className="application-details">
                    <div>
                      <span>📍</span>
                      <p>
                        <small>Location</small>
                        {item.job?.location || 'Not available'}
                      </p>
                    </div>
                  </div>

                  <div className="application-card-footer">
                    <span className="application-footer-label">Bookmarked Opportunity</span>
                    <button
                      className="remove-button"
                      onClick={() => removeSavedJob(item.job?.id)}
                    >
                      Remove Saved Job
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* INTERVIEWS */}
      {activeJobTab === 'Interview' && (
        <section className="application-content">
          <div className="content-heading">
            <div>
              <h2>My Interviews</h2>
              <p>Keep track of your upcoming interviews.</p>
            </div>
            <span className="section-count">{interviews.length} Interviews</span>
          </div>

          {interviewLoading ? (
            <p className="application-message">Loading interviews...</p>
          ) : interviews.length === 0 ? (
            renderEmpty('No Interviews Scheduled', 'Your interview schedules will appear here.')
          ) : (
            <div className="application-list">
              {interviews.map(interview => (
                <div className="application-card interview-card" key={interview.id}>
                  <div className="application-card-top">
                    <div className="company-avatar">📅</div>
                    <div className="application-job-info">
                      <h3>{interview.jobTitle}</h3>
                      <p>{interview.companyName}</p>
                    </div>
                    <span className="interview-label">
                      {interview.status || 'SCHEDULED'}
                    </span>
                  </div>

                  <div className="application-details">
                    <div>
                      <span>👤</span>
                      <p><small>Applicant</small>{interview.applicantName}</p>
                    </div>
                    <div>
                      <span>📅</span>
                      <p><small>Interview Date</small>{interview.interviewDate}</p>
                    </div>
                    <div>
                      <span>🕒</span>
                      <p><small>Interview Time</small>{interview.interviewTime}</p>
                    </div>
                    <div>
                      <span>💻</span>
                      <p><small>Interview Type</small>{interview.interviewType}</p>
                    </div>
                  </div>

                  {(interview.meetingLink || interview.location || interview.instructions) && (
                    <div className="interview-extra">
                      {interview.meetingLink && (
                        <a
                          className="meeting-link"
                          href={interview.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Join Interview ↗
                        </a>
                      )}
                      {interview.location && <p>📍 {interview.location}</p>}
                      {interview.instructions && <p>📝 {interview.instructions}</p>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ARCHIVED */}
      {activeJobTab === 'Archived' && (
        <section className="application-content">
          <div className="content-heading">
            <div>
              <h2>Archived Applications</h2>
              <p>Manage your previously archived applications.</p>
            </div>
            <span className="section-count">{archivedApplications.length} Archived</span>
          </div>

          <input
            className="archive-search"
            type="text"
            placeholder="🔍 Search archived jobs..."
            value={archiveSearch}
            onChange={e => setArchiveSearch(e.target.value)}
          />

          {archiveLoading ? (
            <p className="application-message">Loading archived applications...</p>
          ) : filteredArchivedApplications.length === 0 ? (
            renderEmpty('No Archived Applications', 'Archived applications will appear here.')
          ) : (
            <div className="application-list">
              {filteredArchivedApplications.map(app => (
                <div className="application-card" key={app.id}>
                  <div className="application-card-top">
                    <div className="company-avatar">📁</div>
                    <div className="application-job-info">
                      <h3>{app.jobTitle}</h3>
                      <p>{app.company}</p>
                    </div>
                    {renderStatus(app.status)}
                  </div>

                  <div className="application-details">
                    <div>
                      <span>👤</span>
                      <p><small>Applied By</small>{app.applicantName}</p>
                    </div>
                  </div>

                  <div className="application-card-footer">
                    <span className="application-footer-label">Archived Application</span>
                    <button
                      className="restore-button"
                      onClick={() => restoreApplication(app.id)}
                    >
                      ↩ Restore Application
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export default MyApplications
