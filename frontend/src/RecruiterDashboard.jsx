


import { useEffect, useState } from 'react'
import { API_BASE_URL, apiRequest } from './services/api'
import MyCompanyProfile from './MyCompanyProfile'
import './RecruiterDashboard.css'

function RecruiterApplications() {
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  const [showInterviewForm, setShowInterviewForm] = useState(null)
  const [showCompany, setShowCompany] = useState(false)

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')

  const [interviewData, setInterviewData] = useState({
    interviewDate: '',
    interviewTime: '',
    interviewType: 'ONLINE',
    meetingLink: '',
    location: '',
    instructions: ''
  })

  // FETCH JOBS AND APPLICATIONS
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const token = localStorage.getItem('token')

        const myJobs = await apiRequest('/jobs/my', 'GET', null, token)
        setJobs(myJobs || [])

        const allApplications = []

        for (const job of myJobs || []) {
          const result = await apiRequest(
            `/applications/job/${job.id}`,
            'GET',
            null,
            token
          )

          allApplications.push(
            ...(result || []).map(app => ({
              ...app,
              jobTitle: app.jobTitle || job.title,
              company: app.company || job.company
            }))
          )
        }

        setApplications(allApplications)

      } catch (error) {
        alert('Unable to load applicants: ' + error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
  }, [])

  // UPDATE APPLICATION STATUS
  const updateStatus = async (applicationId, status) => {
    try {
      const token = localStorage.getItem('token')

      const updated = await apiRequest(
        `/applications/${applicationId}/status?status=${status}`,
        'PUT',
        null,
        token
      )

      setApplications(previous =>
        previous.map(app =>
          app.id === applicationId
            ? { ...app, status: updated.status || status }
            : app
        )
      )

      alert(`Application ${status.toLowerCase()} successfully!`)

    } catch (error) {
      alert('Status update failed: ' + error.message)
    }
  }

  // SCHEDULE INTERVIEW
  const scheduleInterview = async (applicationId) => {
    try {
      const token = localStorage.getItem('token')

      await apiRequest(
        `/interviews/${applicationId}`,
        'POST',
        interviewData,
        token
      )

      alert('Interview scheduled successfully!')

      setShowInterviewForm(null)

      setInterviewData({
        interviewDate: '',
        interviewTime: '',
        interviewType: 'ONLINE',
        meetingLink: '',
        location: '',
        instructions: ''
      })

    } catch (error) {
      alert('Interview scheduling failed: ' + error.message)
    }
  }

  // DOWNLOAD RESUME
  const downloadResume = async (applicationId) => {
    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        `${API_BASE_URL}/applications/${applicationId}/resume`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        const errorText = await response.text()

        if (response.status === 404) {
          throw new Error('Resume not uploaded by this applicant.')
        }

        throw new Error(errorText || 'Resume download failed')
      }

      const blob = await response.blob()
      const fileUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = fileUrl
      link.download = `Applicant_Resume_${applicationId}.pdf`

      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      window.URL.revokeObjectURL(fileUrl)

    } catch (error) {
      alert('Resume download failed: ' + error.message)
    }
  }

  // SEARCH AND FILTER
  const filteredApplications = applications.filter(app => {
    const matchesSearch =
      (app.applicantName || '').toLowerCase().includes(search.toLowerCase()) ||
      (app.jobTitle || '').toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      filterStatus === 'ALL' || app.status === filterStatus

    return matchesSearch && matchesStatus
  })

  const pendingCount = applications.filter(
    a => a.status === 'PENDING'
  ).length

  const acceptedCount = applications.filter(
    a => a.status === 'ACCEPTED'
  ).length

  const rejectedCount = applications.filter(
    a => a.status === 'REJECTED'
  ).length

  // COMPANY PROFILE PAGE
  if (showCompany) {
    return (
      <div>
        <button
          onClick={() => setShowCompany(false)}
          style={{
            margin: '20px',
            padding: '12px 22px',
            background: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          ← Back to Dashboard
        </button>

        <MyCompanyProfile />
      </div>
    )
  }

  return (
    <div className="recruiter-dashboard">

      {/* HEADER */}
      <div className="recruiter-welcome">

        <div>
          <span className="recruiter-eyebrow">
            JOBCONNECT RECRUITER PORTAL
          </span>

          <h1>Recruiter Dashboard</h1>

          <p>
            Manage your job postings and discover talented candidates.
          </p>

          <button
            onClick={() => setShowCompany(true)}
            style={{
              marginTop: '15px',
              padding: '12px 20px',
              background: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            🏢 Company Profile
          </button>
        </div>

        <div className="recruiter-welcome-icon">💼</div>

      </div>

      {/* STATISTICS */}
      <div className="recruiter-stats">

        <div className="recruiter-stat-card blue-stat">
          <div className="stat-icon">💼</div>
          <div>
            <p>Total Jobs</p>
            <h2>{jobs.length}</h2>
            <span>Posted by you</span>
          </div>
        </div>

        <div className="recruiter-stat-card purple-stat">
          <div className="stat-icon">👥</div>
          <div>
            <p>Total Applicants</p>
            <h2>{applications.length}</h2>
            <span>Received applications</span>
          </div>
        </div>

        <div className="recruiter-stat-card orange-stat">
          <div className="stat-icon">⏳</div>
          <div>
            <p>Pending Review</p>
            <h2>{pendingCount}</h2>
            <span>Awaiting your decision</span>
          </div>
        </div>

        <div className="recruiter-stat-card green-stat">
          <div className="stat-icon">✓</div>
          <div>
            <p>Accepted</p>
            <h2>{acceptedCount}</h2>
            <span>Selected candidates</span>
          </div>
        </div>

      </div>

      {/* APPLICATION OVERVIEW */}
      <div className="recruiter-overview">

        <div>
          <h2>Application Overview</h2>
          <p>Summary of your candidate applications.</p>
        </div>

        <div className="overview-items">

          <div>
            <span className="overview-dot pending-dot"></span>
            Pending <strong>{pendingCount}</strong>
          </div>

          <div>
            <span className="overview-dot accepted-dot"></span>
            Accepted <strong>{acceptedCount}</strong>
          </div>

          <div>
            <span className="overview-dot rejected-dot"></span>
            Rejected <strong>{rejectedCount}</strong>
          </div>

        </div>
      </div>

      {/* APPLICANTS */}
      <div className="recruiter-applicants-section">

        <div className="recruiter-section-heading">

          <div>
            <h2>Recent Applicants</h2>
            <p>Review candidates and manage applications.</p>
          </div>

          <span className="applicant-total">
            {applications.length} Applicants
          </span>

        </div>

        {/* SEARCH AND FILTER */}
        <div className="recruiter-filters">

          <input
            type="text"
            placeholder="🔍 Search applicant or job..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
          >
            <option value="ALL">All Applications</option>
            <option value="PENDING">Pending</option>
            <option value="ACCEPTED">Accepted</option>
            <option value="REJECTED">Rejected</option>
          </select>

        </div>

        {loading ? (
          <div className="recruiter-empty">
            <p>Loading applicants...</p>
          </div>

        ) : filteredApplications.length === 0 ? (
          <div className="recruiter-empty">
            <div>📂</div>
            <h3>No Applicants Found</h3>
            <p>Applications matching your search will appear here.</p>
          </div>

        ) : (

          <div className="recruiter-applicant-list">

            {filteredApplications.map(app => (

              <div className="recruiter-applicant-card" key={app.id}>

                <div className="applicant-card-header">

                  <div className="applicant-avatar">
                    {(app.applicantName || 'A').charAt(0).toUpperCase()}
                  </div>

                  <div className="applicant-info">
                    <h3>{app.applicantName || 'Applicant'}</h3>
                    <p>{app.jobTitle || 'Job title unavailable'}</p>
                    <small>{app.company || 'Company unavailable'}</small>
                  </div>

                  <span className={`recruiter-status ${
                    app.status === 'ACCEPTED'
                      ? 'accepted-status'
                      : app.status === 'REJECTED'
                      ? 'rejected-status'
                      : 'pending-status'
                  }`}>
                    {app.status || 'PENDING'}
                  </span>

                </div>

                <div className="applicant-applied-date">
                  <span>📅</span>
                  Applied on: {
                    app.appliedAt
                      ? new Date(app.appliedAt).toLocaleDateString()
                      : 'N/A'
                  }
                </div>

                {/* ACTION BUTTONS */}
                <div className="applicant-actions">

                  <button
                    className="resume-btn"
                    onClick={() => downloadResume(app.id)}
                  >
                    📄 Download Resume
                  </button>

                  <button
                    className="schedule-btn"
                    onClick={() => setShowInterviewForm(app.id)}
                  >
                    📅 Schedule Interview
                  </button>

                  {app.status === 'PENDING' && (
                    <>
                      <button
                        className="accept-btn"
                        onClick={() => updateStatus(app.id, 'ACCEPTED')}
                      >
                        ✓ Accept
                      </button>

                      <button
                        className="reject-btn"
                        onClick={() => updateStatus(app.id, 'REJECTED')}
                      >
                        ✕ Reject
                      </button>
                    </>
                  )}

                </div>

                {/* INTERVIEW FORM */}
                {showInterviewForm === app.id && (

                  <div className="interview-form">

                    <h3>📅 Schedule Interview</h3>

                    <p>
                      Enter the interview details for {app.applicantName}.
                    </p>

                    <div className="interview-form-grid">

                      <label>
                        Interview Date
                        <input
                          type="date"
                          min={new Date().toISOString().split('T')[0]}
                          value={interviewData.interviewDate}
                          onChange={e => setInterviewData({
                            ...interviewData,
                            interviewDate: e.target.value
                          })}
                        />
                      </label>

                      <label>
                        Interview Time
                        <input
                          type="time"
                          value={interviewData.interviewTime}
                          onChange={e => setInterviewData({
                            ...interviewData,
                            interviewTime: e.target.value
                          })}
                        />
                      </label>

                      <label>
                        Interview Type
                        <select
                          value={interviewData.interviewType}
                          onChange={e => setInterviewData({
                            ...interviewData,
                            interviewType: e.target.value
                          })}
                        >
                          <option value="ONLINE">Online</option>
                          <option value="OFFLINE">Offline</option>
                        </select>
                      </label>

                      <label>
                        Meeting Link
                        <input
                          type="text"
                          placeholder="Enter meeting link"
                          value={interviewData.meetingLink}
                          onChange={e => setInterviewData({
                            ...interviewData,
                            meetingLink: e.target.value
                          })}
                        />
                      </label>

                      <label className="full-width">
                        Interview Location
                        <input
                          type="text"
                          placeholder="Enter interview location"
                          value={interviewData.location}
                          onChange={e => setInterviewData({
                            ...interviewData,
                            location: e.target.value
                          })}
                        />
                      </label>

                      <label className="full-width">
                        Instructions
                        <textarea
                          placeholder="Enter instructions for applicant"
                          value={interviewData.instructions}
                          onChange={e => setInterviewData({
                            ...interviewData,
                            instructions: e.target.value
                          })}
                        />
                      </label>

                    </div>

                    <div className="interview-form-buttons">

                      <button
                        className="interview-confirm-btn"
                        disabled={
                          !interviewData.interviewDate ||
                          !interviewData.interviewTime
                        }
                        onClick={() => scheduleInterview(app.id)}
                      >
                        Confirm Interview
                      </button>

                      <button
                        className="interview-cancel-btn"
                        onClick={() => setShowInterviewForm(null)}
                      >
                        Cancel
                      </button>

                    </div>

                  </div>
                )}

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  )
}

export default RecruiterApplications
