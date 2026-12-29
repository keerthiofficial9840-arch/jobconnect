
import { useState, useEffect } from 'react'
import './App.css'
import { API_BASE_URL } from './services/api'
import JobSeekerDashboard from './Jobseekerdashboard'
import RecruiterDashboard from './RecruiterDashboard'
import Profile from './profile'


function App() {
  const [isRegister, setIsRegister] = useState(false)
  const [formAnimation, setFormAnimation] = useState('slide-in-right')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showProfile, setShowProfile] = useState(false)

  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [showResetPassword, setShowResetPassword] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = (title, message, type = 'success') => {
    const id = Date.now()
    setToast({ id, title, message, type })
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current))
    }, 3800)
  }

  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [showNotifications, setShowNotifications] = useState(false)

  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    password: '',
    phone: '',
    location: '',
    role: 'JOB_SEEKER'
  })

  const loadNotifications = async () => {
    const token = localStorage.getItem('token')
    if (!token) return

    try {
      const [notificationResponse, countResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/notifications`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/notifications/unread-count`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])

      if (!notificationResponse.ok || !countResponse.ok) {
        throw new Error('Unable to load notifications')
      }

      const notificationData = await notificationResponse.json()
      const countData = await countResponse.json()

      setNotifications(notificationData)
      setUnreadCount(countData.count)
    } catch (error) {
      console.error('Notification error:', error)
    }
  }

  useEffect(() => {
    if (!isLoggedIn) return
    const token = localStorage.getItem('token')
    if (!token) return

    let active = true
    ;(async () => {
      try {
        const [notificationResponse, countResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/notifications`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch(`${API_BASE_URL}/notifications/unread-count`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ])

        if (!notificationResponse.ok || !countResponse.ok) return
        const notificationData = await notificationResponse.json()
        const countData = await countResponse.json()
        if (active) {
          setNotifications(notificationData)
          setUnreadCount(countData.count)
        }
      } catch (error) {
        console.error('Notification error:', error)
      }
    })()

    return () => {
      active = false
    }
  }, [isLoggedIn])

  const markAsRead = async (id) => {
    const token = localStorage.getItem('token')

    try {
      const response = await fetch(
        `${API_BASE_URL}/notifications/${id}/read`,
        {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        }
      )

      if (!response.ok) throw new Error('Could not mark notification as read')
      loadNotifications()
    } catch (error) {
      alert(error.message)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleForgotPassword = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/forgot-password`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: forgotEmail })
        }
      )

      const message = await response.text()

      if (response.ok) {
        alert(message)
        setShowForgotPassword(false)
        setShowResetPassword(true)
      } else {
        alert(message)
      }
    } catch {
      alert('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/reset-password`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: resetToken,
            newPassword: newPassword
          })
        }
      )

      const message = await response.text()

      if (response.ok) {
        alert(message)
        setShowResetPassword(false)
        setShowForgotPassword(false)
        setResetToken('')
        setNewPassword('')
        setForgotEmail('')
        setIsRegister(false)
        setFormData({ ...formData, password: '' })
      } else {
        alert(message)
      }
    } catch {
      alert('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (isRegister) {
        const response = await fetch(
          `${API_BASE_URL}/auth/register`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fullname: formData.fullname,
              email: formData.email,
              password: formData.password,
              phone: formData.phone,
              location: formData.location,
              role: formData.role
            })
          }
        )

        const responseText = await response.text()
        let result = {}

        try {
          result = responseText ? JSON.parse(responseText) : {}
        } catch {
          result = { message: responseText }
        }

        if (!response.ok) {
          throw new Error(result.message || 'Registration failed')
        }

        showToast('Account created!', 'Registration successful. Please sign in to continue.', 'success')
        setIsRegister(false)
        setFormData({ ...formData, password: '' })
      } else {
        const response = await fetch(
          `${API_BASE_URL}/auth/login`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: formData.email,
              password: formData.password
            })
          }
        )

        const responseText = await response.text()
        let result = {}

        try {
          result = responseText ? JSON.parse(responseText) : {}
        } catch {
          result = { message: responseText }
        }

        if (!response.ok) {
          throw new Error(result.message || 'Login failed')
        }

        if (result.role !== formData.role) {
          throw new Error(
            `This account is registered as ${result.role === 'RECRUITER' ? 'Recruiter' : 'Job Seeker'}. Please select the correct account type.`
          )
        }

        localStorage.setItem('token', result.token)
        localStorage.setItem('role', result.role)
        localStorage.setItem('userId', result.userId)

        setIsLoggedIn(true)
        setShowProfile(false)
        showToast(
          'Welcome back!',
          `Signed in as ${result.role === 'RECRUITER' ? 'Recruiter' : 'Job Seeker'}.`,
          'success'
        )
      }
    } catch (error) {
      showToast('Authentication failed', error.message, 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const toastPopup = toast && (
    <div key={toast.id} className={`toast-popup toast-${toast.type}`} role="status" aria-live="polite">
      <div className="toast-icon">
        {toast.type === 'error' ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </div>
      <div className="toast-content">
        <strong>{toast.title}</strong>
        <p>{toast.message}</p>
      </div>
      <button
        type="button"
        className="toast-close"
        onClick={() => setToast(null)}
        aria-label="Close notification"
      >
        ×
      </button>
      <div className="toast-progress" />
    </div>
  )

  if (isLoggedIn) {
    const role = localStorage.getItem('role')

    return (
      <div>
        {toastPopup}
        <div className="dashboard-topbar">
          <div className="notification-wrapper">
            <button
              className="notification-button"
              onClick={() => {
                setShowNotifications(!showNotifications)
                loadNotifications()
              }}
            >
              🔔
              {unreadCount > 0 && (
                <span className="notification-count">{unreadCount}</span>
              )}
            </button>

            {showNotifications && (
              <div className="notification-dropdown">
                <h3>Notifications</h3>
                {notifications.length === 0 ? (
                  <p>No notifications yet.</p>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification.id}
                      onClick={() => {
                        if (!notification.read) markAsRead(notification.id)
                      }}
                      className={`notification-item ${notification.read ? 'read' : 'unread'}`}
                    >
                      <p>{notification.message}</p>
                      <small>{notification.read ? 'Read' : 'Unread'}</small>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <button
            className="logout-button"
            onClick={() => {
              localStorage.removeItem('token')
              localStorage.removeItem('role')
              localStorage.removeItem('userId')
              setIsLoggedIn(false)
              setShowProfile(false)
              setNotifications([])
              setUnreadCount(0)
              setShowNotifications(false)
            }}
          >
            Logout
          </button>
        </div>

        {showProfile ? (
          <Profile />
        ) : role === 'RECRUITER' ? (
          <RecruiterDashboard />
        ) : (
          <JobSeekerDashboard />
        )}
      </div>
    )
  }

  return (
    <div className="auth-page">
      {toastPopup}
      <div className="auth-grid-overlay" aria-hidden="true"></div>
      <div className="auth-background-shape shape-one" aria-hidden="true"></div>
      <div className="auth-background-shape shape-two" aria-hidden="true"></div>

      <div className="auth-layout">
        <section className="auth-intro">
          <div className="intro-top">
            <div className="brand">
              <span className="brand-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
              </span>
              <span>JobConnect</span>
            </div>

            <span className="live-badge">
              <span className="live-dot"></span>
              Verified Talent Network
            </span>
          </div>

          <div className="intro-content">
            <span className="intro-tag">YOUR NEXT CHAPTER STARTS HERE</span>
            <h1>
              Connect with your
              <br />
              <span>next career move.</span>
            </h1>
            <p>
              Discover curated roles, showcase your profile, and connect directly
              with hiring teams — all in one streamlined workspace.
            </p>

            <div className="intro-metrics">
              <div className="metric-pill">
                <strong>12k+</strong>
                <span>Active Candidates</span>
              </div>
              <div className="metric-pill">
                <strong>850+</strong>
                <span>Hiring Teams</span>
              </div>
              <div className="metric-pill">
                <strong>48h</strong>
                <span>Avg. Response</span>
              </div>
            </div>

            <div className="floating-job-cards">
              <div className="floating-job-card job-card-one">
                <span className="job-card-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="16 18 22 12 16 6" />
                    <polyline points="8 6 2 12 8 18" />
                  </svg>
                </span>
                <div className="job-card-meta">
                  <strong>Frontend Developer</strong>
                  <small>Remote · Full Time · \$95k–\$130k</small>
                </div>
                <span className="job-card-tag tag-new">NEW</span>
              </div>

              <div className="floating-job-card job-card-two">
                <span className="job-card-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 19l7-7 3 3-7 7-3-3z" />
                    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                  </svg>
                </span>
                <div className="job-card-meta">
                  <strong>Product &amp; UI/UX Designer</strong>
                  <small>Hybrid · Full Time · \$90k–\$120k</small>
                </div>
                <span className="job-card-tag tag-hot">HOT</span>
              </div>

              <div className="floating-job-card job-card-three">
                <span className="job-card-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="20" x2="18" y2="10" />
                    <line x1="12" y1="20" x2="12" y2="4" />
                    <line x1="6" y1="20" x2="6" y2="14" />
                  </svg>
                </span>
                <div className="job-card-meta">
                  <strong>Senior Data Analyst</strong>
                  <small>On-site · Full Time · \$105k–\$140k</small>
                </div>
                <span className="job-card-tag tag-new">NEW</span>
              </div>
            </div>
          </div>

          <div className="intro-footer">
            <span>Built for modern hiring</span>
            <span>© {new Date().getFullYear()} JobConnect</span>
          </div>
        </section>

        <section className="auth-form-side">
          <div key={isRegister ? 'register' : 'login'} className={`auth-card ${formAnimation}`}>
            <div className="mobile-brand">
              <span className="brand-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
              </span>
              <span>JobConnect</span>
            </div>

            {showForgotPassword ? (
              <>
                <div className="form-heading">
                  <span className="form-icon-badge">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <h2>Forgot password?</h2>
                  <p>Enter your registered email to get a reset token.</p>
                </div>

                <form onSubmit={handleForgotPassword}>
                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                  />
                  <button className="primary-button" type="submit" disabled={isLoading}>
                    {isLoading ? 'Please wait...' : 'Generate Reset Token →'}
                  </button>
                </form>

                <button
                  className="text-button back-link"
                  onClick={() => {
                    setShowForgotPassword(false)
                    setForgotEmail('')
                  }}
                >
                  ← Back to Login
                </button>
              </>
            ) : showResetPassword ? (
              <>
                <div className="form-heading">
                  <span className="form-icon-badge">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
                    </svg>
                  </span>
                  <h2>Reset password</h2>
                  <p>Enter the reset token from the backend console.</p>
                </div>

                <form onSubmit={handleResetPassword}>
                  <label>Reset Token</label>
                  <input
                    type="text"
                    placeholder="Paste your reset token"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    required
                  />

                  <label>New Password</label>
                  <div className="password-field">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      minLength={8}
                      required
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>

                  <button className="primary-button" type="submit" disabled={isLoading}>
                    {isLoading ? 'Please wait...' : 'Reset Password →'}
                  </button>
                </form>

                <button
                  className="text-button back-link"
                  onClick={() => {
                    setShowResetPassword(false)
                    setShowForgotPassword(true)
                    setResetToken('')
                    setNewPassword('')
                  }}
                >
                  ← Back
                </button>
              </>
            ) : (
              <>
                <div className="form-heading">
                  <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
                  <p>
                    {isRegister
                      ? 'Set up your JobConnect profile in seconds.'
                      : 'Sign in to access your workspace.'}
                  </p>
                </div>

                <div className="auth-switch">
                  <button
                    className={!isRegister ? 'active' : ''}
                    onClick={() => {
                      setFormAnimation('slide-in-right')
                      setIsRegister(false)
                    }}
                    type="button"
                  >
                    Sign In
                  </button>
                  <button
                    className={isRegister ? 'active' : ''}
                    onClick={() => {
                      setFormAnimation('slide-in-left')
                      setIsRegister(true)
                    }}
                    type="button"
                  >
                    Create Account
                  </button>
                </div>

                <form onSubmit={handleSubmit}>
                  <label>Select Account Type</label>
                  <div className="role-options">
                    <button
                      type="button"
                      className={`role-option ${formData.role === 'JOB_SEEKER' ? 'selected' : ''}`}
                      onClick={() => setFormData({ ...formData, role: 'JOB_SEEKER' })}
                    >
                      <span className="role-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                      </span>
                      <strong>Job Seeker</strong>
                      <small>Find opportunities</small>
                    </button>

                    <button
                      type="button"
                      className={`role-option ${formData.role === 'RECRUITER' ? 'selected' : ''}`}
                      onClick={() => setFormData({ ...formData, role: 'RECRUITER' })}
                    >
                      <span className="role-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 21h18" />
                          <path d="M5 21V7l8-4v18" />
                          <path d="M19 21V11l-6-4" />
                          <path d="M9 9v.01" />
                          <path d="M9 12v.01" />
                          <path d="M9 15v.01" />
                          <path d="M9 18v.01" />
                        </svg>
                      </span>
                      <strong>Recruiter</strong>
                      <small>Hire top talent</small>
                    </button>
                  </div>

                  {isRegister && (
                    <div className="register-fields-grid">
                      <div className="field-full">
                        <label>Full Name</label>
                        <input
                          type="text"
                          name="fullname"
                          placeholder="Jane Doe"
                          value={formData.fullname}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div>
                        <label>Phone Number</label>
                        <input
                          type="tel"
                          name="phone"
                          placeholder="+1 555 0199"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div>
                        <label>Location</label>
                        <input
                          type="text"
                          name="location"
                          placeholder="San Francisco, CA"
                          value={formData.location}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                  )}

                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="you@company.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />

                  <label>Password</label>
                  <div className="password-field">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>

                  {!isRegister && (
                    <div className="forgot-row">
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => {
                          setForgotEmail(formData.email)
                          setShowForgotPassword(true)
                        }}
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}

                  <button className="primary-button" type="submit" disabled={isLoading}>
                    {isLoading
                      ? 'Please wait...'
                      : isRegister
                        ? 'Create Account →'
                        : 'Sign In to JobConnect →'}
                  </button>
                </form>

                <p className="bottom-note">
                  {isRegister
                    ? 'Already have an account? '
                    : "Don't have an account? "}
                  <button
                    type="button"
                    onClick={() => {
                      setFormAnimation(isRegister ? 'slide-in-right' : 'slide-in-left')
                      setIsRegister(!isRegister)
                    }}
                  >
                    {isRegister ? 'Sign In' : 'Create account'}
                  </button>
                </p>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default App
