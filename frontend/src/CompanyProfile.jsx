import React, { useState } from "react";
import "./MyCompanyProfile.css";

function MyCompanyProfile() {
  const [isEditing, setIsEditing] = useState(false);

  const [company, setCompany] = useState({
    companyName: "",
    email: "",
    phone: "",
    website: "",
    industry: "",
    companySize: "",
    location: "",
    foundedYear: "",
    description: "",
    logo: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setCompany((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setIsEditing(false);
    alert("Company profile saved successfully!");
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  return (
    <div className="my-company-profile">
      <div className="my-company-container">

        <div className="company-page-header">
          <div>
            <h1>Company Profile</h1>
            <p>Manage your company information and details</p>
          </div>

          {!isEditing && (
            <button
              className="company-edit-btn"
              onClick={() => setIsEditing(true)}
            >
              ✏️ Edit Profile
            </button>
          )}
        </div>

        <div className="company-profile-card">

          <div className="company-profile-banner">
            <div className="company-profile-logo">
              {company.logo ? (
                <img src={company.logo} alt="Company Logo" />
              ) : (
                <span>🏢</span>
              )}
            </div>

            <div className="company-banner-info">
              <h2>{company.companyName || "Your Company Name"}</h2>
              <p>{company.industry || "Your Industry"}</p>
              <span>📍 {company.location || "Company Location"}</span>
            </div>
          </div>

          <form onSubmit={handleSave}>
            <h3 className="company-section-heading">
              Basic Information
            </h3>

            <div className="company-form-grid">

              <div className="company-input-group">
                <label>Company Name *</label>
                <input
                  type="text"
                  name="companyName"
                  value={company.companyName}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  disabled={!isEditing}
                  required
                />
              </div>

              <div className="company-input-group">
                <label>Industry</label>
                <input
                  type="text"
                  name="industry"
                  value={company.industry}
                  onChange={handleChange}
                  placeholder="e.g. Information Technology"
                  disabled={!isEditing}
                />
              </div>

              <div className="company-input-group">
                <label>Company Email *</label>
                <input
                  type="email"
                  name="email"
                  value={company.email}
                  onChange={handleChange}
                  placeholder="company@example.com"
                  disabled={!isEditing}
                  required
                />
              </div>

              <div className="company-input-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={company.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  disabled={!isEditing}
                />
              </div>

              <div className="company-input-group">
                <label>Website</label>
                <input
                  type="url"
                  name="website"
                  value={company.website}
                  onChange={handleChange}
                  placeholder="https://www.example.com"
                  disabled={!isEditing}
                />
              </div>

              <div className="company-input-group">
                <label>Company Size</label>
                <select
                  name="companySize"
                  value={company.companySize}
                  onChange={handleChange}
                  disabled={!isEditing}
                >
                  <option value="">Select company size</option>
                  <option value="1-10">1-10 Employees</option>
                  <option value="11-50">11-50 Employees</option>
                  <option value="51-200">51-200 Employees</option>
                  <option value="201-500">201-500 Employees</option>
                  <option value="500+">500+ Employees</option>
                </select>
              </div>

              <div className="company-input-group">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={company.location}
                  onChange={handleChange}
                  placeholder="City, State"
                  disabled={!isEditing}
                />
              </div>

              <div className="company-input-group">
                <label>Founded Year</label>
                <input
                  type="number"
                  name="foundedYear"
                  value={company.foundedYear}
                  onChange={handleChange}
                  placeholder="e.g. 2020"
                  disabled={!isEditing}
                />
              </div>

              <div className="company-input-group full-width">
                <label>Company Logo URL</label>
                <input
                  type="url"
                  name="logo"
                  value={company.logo}
                  onChange={handleChange}
                  placeholder="Enter company logo image URL"
                  disabled={!isEditing}
                />
              </div>

              <div className="company-input-group full-width">
                <label>Company Description</label>
                <textarea
                  name="description"
                  value={company.description}
                  onChange={handleChange}
                  placeholder="Tell us about your company..."
                  rows="5"
                  disabled={!isEditing}
                />
              </div>

            </div>

            {isEditing && (
              <div className="company-form-actions">
                <button
                  type="button"
                  className="company-cancel-btn"
                  onClick={handleCancel}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="company-save-btn"
                >
                  Save Changes
                </button>
              </div>
            )}

          </form>
        </div>

      </div>
    </div>
  );
}

export default MyCompanyProfile;
