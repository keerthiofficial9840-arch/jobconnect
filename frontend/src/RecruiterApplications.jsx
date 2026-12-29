
import { useEffect, useState } from 'react'
import { API_BASE_URL, apiRequest } from './services/api'
import './RecruiterApplications.css'

function RecruiterApplications() {
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  const [showInterviewForm, setShowInterviewForm] = useState(null)

  const [interviewData, setInterviewData] = useState({
    interviewDate: '',
    interviewTime: '',
    interviewType: 'ONLINE',
    meetingLink: '',
    location: '',
    instructions: ''
  })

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
            ...(result || []).map((app) => ({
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

  const updateStatus = async (applicationId, status) => {
    try {
      const token = localStorage.getItem('token')

      const updated = await apiRequest(
        `/applications/${applicationId}/status?status=${status}`,
        'PUT',
        null,
        token
      )

      setApplications((previous) =>
        previous.map((app) =>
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

  // Schedule Interview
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

  // Download Applicant Resume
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

  return (
    <div style={{
      padding: '30px',
      background: '#f1f5f9',
      minHeight: '100vh'
    }}>
      <h1 style={{ color: '#1e3a8a' }}>
        Recruiter Applicants Dashboard
      </h1>

      <h2 style={{ marginTop: '25px' }}>
        My Posted Jobs: {jobs.length}
      </h2>

      {loading ? (
        <p>Loading applicants...</p>
      ) : applications.length === 0 ? (
        <p>No applicants have applied for your jobs yet.</p>
      ) : (
        applications.map((app) => (
          <div
            key={app.id}
            style={{
              background: 'white',
              padding: '22px',
              marginTop: '18px',
              borderRadius: '10px',
              boxShadow: '0 3px 12px rgba(0,0,0,0.06)'
            }}
          >
            <h3 style={{ color: '#2563eb' }}>
              {app.applicantName}
            </h3>

            <p>Job: {app.jobTitle}</p>
            <p>Company: {app.company}</p>

            <p>
              Applied Date:{' '}
              {app.appliedAt
                ? new Date(app.appliedAt).toLocaleDateString()
                : 'N/A'}
            </p>

            <p>
              Status: <strong>{app.status}</strong>
            </p>

            <div style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap',
              marginTop: '12px'
            }}>
              <button
                onClick={() => downloadResume(app.id)}
                style={{
                  background: '#2563eb',
                  color: 'white',
                  padding: '10px 18px',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                Download Resume
              </button>

              <button
                onClick={() => setShowInterviewForm(app.id)}
                style={{
                  background: '#7c3aed',
                  color: 'white',
                  padding: '10px 18px',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                Schedule Interview
              </button>

              {app.status === 'PENDING' && (
                <>
                  <button
                    onClick={() => updateStatus(app.id, 'ACCEPTED')}
                    style={{
                      background: '#16a34a',
                      color: 'white',
                      padding: '10px 18px',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    Accept
                  </button>

                  <button
                    onClick={() => updateStatus(app.id, 'REJECTED')}
                    style={{
                      background: '#dc2626',
                      color: 'white',
                      padding: '10px 18px',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    Reject
                  </button>
                </>
              )}
            </div>

            {/* Interview Form */}
{showInterviewForm === app.id && (
  <div className="interview-form">
    <h3>Schedule Interview</h3>

    <input
      type="date"
      required
      value={interviewData.interviewDate}
      onChange={(e) => setInterviewData({
        ...interviewData,
        interviewDate: e.target.value
      })}
    />

    <input
      type="time"
      required
      value={interviewData.interviewTime}
      onChange={(e) => setInterviewData({
        ...interviewData,
        interviewTime: e.target.value
      })}
    />

    <select
      value={interviewData.interviewType}
      onChange={(e) => setInterviewData({
        ...interviewData,
        interviewType: e.target.value
      })}
    >
      <option value="ONLINE">Online</option>
      <option value="OFFLINE">Offline</option>
    </select>

    <input
      type="text"
      placeholder="Meeting Link"
      value={interviewData.meetingLink}
      onChange={(e) => setInterviewData({
        ...interviewData,
        meetingLink: e.target.value
      })}
    />

    <input
      type="text"
      placeholder="Interview Location"
      value={interviewData.location}
      onChange={(e) => setInterviewData({
        ...interviewData,
        location: e.target.value
      })}
    />

    <textarea
      placeholder="Instructions for applicant"
      value={interviewData.instructions}
      onChange={(e) => setInterviewData({
        ...interviewData,
        instructions: e.target.value
      })}
    />

    <div className="interview-form-buttons">
      <button
        className="interview-confirm-btn"
        onClick={() => scheduleInterview(app.id)}
        disabled={!interviewData.interviewDate || !interviewData.interviewTime}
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
        ))
      )}
    </div>
  )
}

export default RecruiterApplications
