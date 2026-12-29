
import { useEffect, useState } from 'react'
import { apiRequest } from './services/api'
import './Profile.css'

function Profile() {
  const [profile, setProfile] = useState({
    fullname: '',
    phone: '',
    location: '',
    profilePhotoUrl: null
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [resumeFile, setResumeFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoUploading, setPhotoUploading] = useState(false)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [savedPhoto, setSavedPhoto] = useState(null)

  const token = localStorage.getItem('token')

  // Load profile
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const result = await apiRequest(
          '/users/profile',
          'GET',
          null,
          token
        )

        setProfile({
          fullname: result.fullname || '',
          phone: result.phone || '',
          location: result.location || '',
          profilePhotoUrl: result.profilePhotoUrl || null
        })
      } catch (error) {
        alert('Profile loading failed: ' + error.message)
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  // Load saved photo
  useEffect(() => {
    let objectUrl

    const loadPhoto = async () => {
      if (!profile.profilePhotoUrl) {
        setSavedPhoto(null)
        return
      }

      try {
        const response = await fetch(
          'http://localhost:8080/api/users/profile-photo',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) {
          throw new Error('Photo loading failed')
        }

        const blob = await response.blob()
        objectUrl = URL.createObjectURL(blob)
        setSavedPhoto(objectUrl)
      } catch (error) {
        console.error('Photo loading error:', error)
      }
    }

    loadPhoto()

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [profile.profilePhotoUrl])

  // Clean up preview URL
  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview)
    }
  }, [photoPreview])

  // Profile input change
  const handleChange = (e) => {
    setProfile(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  // Update profile
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      const result = await apiRequest(
        '/users/profile',
        'PUT',
        {
          fullname: profile.fullname,
          phone: profile.phone,
          location: profile.location
        },
        token
      )

      setProfile(prev => ({
        ...prev,
        fullname: result.fullname || prev.fullname,
        phone: result.phone ?? prev.phone,
        location: result.location ?? prev.location
      }))

      alert('Profile updated successfully!')
    } catch (error) {
      alert('Profile update failed: ' + error.message)
    } finally {
      setSaving(false)
    }
  }

  // Select photo
  const handlePhotoChange = (e) => {
    const file = e.target.files[0]

    if (!file) return

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      alert('Only JPG and PNG images are allowed')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Photo size must be below 5 MB')
      e.target.value = ''
      return
    }

    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  // Upload photo
  const handlePhotoUpload = async (e) => {
    e.preventDefault()

    if (!photoFile) {
      alert('Please select a photo')
      return
    }

    setPhotoUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', photoFile)

      const response = await fetch(
        'http://localhost:8080/api/users/profile-photo',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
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
        throw new Error(result.message || 'Photo upload failed')
      }

      setProfile(prev => ({
        ...prev,
        profilePhotoUrl: result.profilePhotoUrl
      }))

      setPhotoFile(null)
      setPhotoPreview(null)

      alert(result.message || 'Profile photo uploaded successfully!')
    } catch (error) {
      alert('Photo upload failed: ' + error.message)
    } finally {
      setPhotoUploading(false)
    }
  }

  // Upload resume
  const handleResumeUpload = async (e) => {
    e.preventDefault()

    if (!resumeFile) {
      alert('Please select a PDF file')
      return
    }

    if (resumeFile.type !== 'application/pdf') {
      alert('Only PDF files are allowed')
      return
    }

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', resumeFile)

      const response = await fetch(
        'http://localhost:8080/api/users/resume',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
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
        throw new Error(result.message || 'Resume upload failed')
      }

      alert(result.message || 'Resume uploaded successfully!')
      setResumeFile(null)
      e.target.reset()
    } catch (error) {
      alert('Resume upload failed: ' + error.message)
    } finally {
      setUploading(false)
    }
  }

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="profile-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    )
  }

  const displayPhoto = photoPreview || savedPhoto

  return (
    <div className="profile-page">

      <div className="profile-heading">
        <div>
          <span className="profile-eyebrow">JOB CONNECT ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and career details.</p>
        </div>
        <div className="profile-heading-icon">👤</div>
      </div>

      {/* Profile hero */}
      <div className="profile-hero">
        <div className="profile-hero-content">

          <div className="profile-avatar-wrapper">
            {displayPhoto ? (
              <img
                src={displayPhoto}
                alt="Profile"
                className="profile-avatar"
              />
            ) : (
              <div className="profile-avatar profile-avatar-placeholder">
                {profile.fullname?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}

            <span className="profile-avatar-status"></span>
          </div>

          <div className="profile-hero-info">
            <span className="profile-member-label">
              JOB CONNECT MEMBER
            </span>
            <h2>{profile.fullname || 'Your Name'}</h2>
            <p>
              <span>📍</span>
              {profile.location || 'Add your location'}
            </p>
          </div>

          <div className="profile-hero-badge">
            <span>✓</span> Profile
          </div>
        </div>
      </div>

      <div className="profile-content-grid">

        {/* Left column */}
        <div className="profile-left-column">

          {/* Photo card */}
          <div className="profile-card">
            <div className="profile-card-heading">
              <div className="profile-card-icon">📷</div>
              <div>
                <h3>Profile Photo</h3>
                <p>Make your profile recognizable</p>
              </div>
            </div>

            <div className="profile-photo-preview">
              {displayPhoto ? (
                <img src={displayPhoto} alt="Profile preview" />
              ) : (
                <span>
                  {profile.fullname?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              )}
            </div>

            <form onSubmit={handlePhotoUpload}>
              <label className="profile-file-label">
                <span>Choose Photo</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={handlePhotoChange}
                />
              </label>

              {photoFile && (
                <p className="profile-selected-file">
                  {photoFile.name}
                </p>
              )}

              <button
                type="submit"
                className="profile-primary-btn profile-full-btn"
                disabled={photoUploading || !photoFile}
              >
                {photoUploading ? 'Uploading...' : 'Upload Photo'}
              </button>
            </form>

            <p className="profile-help-text">
              JPG or PNG · Maximum 5 MB
            </p>
          </div>

          {/* Resume card */}
          <div className="profile-card">
            <div className="profile-card-heading">
              <div className="profile-card-icon">📄</div>
              <div>
                <h3>My Resume</h3>
                <p>Upload your latest resume</p>
              </div>
            </div>

            <form onSubmit={handleResumeUpload}>
              <label className="profile-resume-upload">
                <span className="resume-upload-icon">📁</span>
                <strong>
                  {resumeFile ? resumeFile.name : 'Choose PDF Resume'}
                </strong>
                <small>Click here to select your file</small>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={e =>
                    setResumeFile(e.target.files[0] || null)
                  }
                />
              </label>

              <button
                type="submit"
                className="profile-primary-btn profile-full-btn"
                disabled={uploading || !resumeFile}
              >
                {uploading ? 'Uploading...' : 'Upload Resume'}
              </button>
            </form>

            <p className="profile-help-text">
              PDF format only
            </p>
          </div>
        </div>

        {/* Right column */}
        <div className="profile-right-column">
          <div className="profile-card profile-details-card">

            <div className="profile-card-heading">
              <div className="profile-card-icon">👤</div>
              <div>
                <h3>Personal Information</h3>
                <p>Update your personal details</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="profile-form-group">
                <label>Full Name</label>
                <div className="profile-input-wrapper">
                  <span>👤</span>
                  <input
                    type="text"
                    name="fullname"
                    placeholder="Enter your full name"
                    value={profile.fullname}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="profile-form-group">
                <label>Phone Number</label>
                <div className="profile-input-wrapper">
                  <span>📞</span>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone number"
                    value={profile.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="profile-form-group">
                <label>Location</label>
                <div className="profile-input-wrapper">
                  <span>📍</span>
                  <input
                    type="text"
                    name="location"
                    placeholder="Enter your location"
                    value={profile.location}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="profile-live-preview">
                <span className="preview-dot"></span>
                Your profile preview updates as you type.
              </div>

              <button
                type="submit"
                className="profile-primary-btn profile-save-btn"
                disabled={saving}
              >
                {saving ? 'Saving Changes...' : '✓  Save Changes'}
              </button>

            </form>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Profile
