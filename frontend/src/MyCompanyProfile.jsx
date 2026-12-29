
import React, { useState } from "react";
import "./MyCompanyProfile.css";

function MyCompanyProfile() {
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

  const [isEditing, setIsEditing] = useState(true);
  const [showProfile, setShowProfile] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setCompany((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }

      const logoUrl = URL.createObjectURL(file);

      setCompany((prev) => ({
        ...prev,
        logo: logoUrl,
      }));
    }
  };

  const handleSave = (e) => {
    e.preventDefault();

    setIsEditing(false);
    setShowProfile(true);

    alert("Company profile saved successfully!");
  };

  const handleEdit = () => {
    setIsEditing(true);
    setShowProfile(false);
  };

  const handleViewProfile = () => {
    setIsEditing(false);
    setShowProfile(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setShowProfile(true);
  };

  return (
    <div className="my-company-profile">
      <div className="my-company-container">

        {/* PAGE HEADER */}
        <div className="company-page-header">
          <div>
            <h1>Company Profile</h1>
            <p>Manage your company information</p>
          </div>

          <div className="company-header-actions">
            <button
              type="button"
              className="company-view-btn"
              onClick={handleViewProfile}
            >
              View Profile
            </button>

            {showProfile && (
              <button
                type="button"
                className="company-edit-btn"
                onClick={handleEdit}
              >
                Edit Profile
              </button>
            )}
          </div>
        </div>

        <div className="company-profile-card">

          {/* COMPANY BANNER */}
          <div className="company-profile-banner">

            <div className="company-profile-logo">
              {company.logo ? (
                <img src={company.logo} alt="Company Logo" />
              ) : (
                company.companyName
                  ? company.companyName.charAt(0).toUpperCase()
                  : "C"
              )}
            </div>

            <div className="company-banner-info">
              <h2>
                {company.companyName || "Your Company Name"}
              </h2>

              <p>
                {company.industry || "Your Industry"}
              </p>

              <span>
                {company.location || "Your Location"}
              </span>
            </div>
          </div>

          {/* VIEW PROFILE */}
          {showProfile && !isEditing ? (
            <div className="company-view-details">

              <h3 className="company-section-heading">
                Company Information
              </h3>

              {company.logo && (
                <div className="company-view-logo">
                  <img src={company.logo} alt="Company Logo" />
                </div>
              )}

              <div className="company-view-grid">

                <div className="company-view-item">
                  <label>Company Name</label>
                  <p>{company.companyName || "Not provided"}</p>
                </div>

                <div className="company-view-item">
                  <label>Company Email</label>
                  <p>{company.email || "Not provided"}</p>
                </div>

                <div className="company-view-item">
                  <label>Phone Number</label>
                  <p>{company.phone || "Not provided"}</p>
                </div>

                <div className="company-view-item">
                  <label>Website</label>
                  {company.website ? (
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {company.website}
                    </a>
                  ) : (
                    <p>Not provided</p>
                  )}
                </div>

                <div className="company-view-item">
                  <label>Industry</label>
                  <p>{company.industry || "Not provided"}</p>
                </div>

                <div className="company-view-item">
                  <label>Company Size</label>
                  <p>{company.companySize || "Not provided"}</p>
                </div>

                <div className="company-view-item">
                  <label>Location</label>
                  <p>{company.location || "Not provided"}</p>
                </div>

                <div className="company-view-item">
                  <label>Founded Year</label>
                  <p>{company.foundedYear || "Not provided"}</p>
                </div>

                <div className="company-view-item full-width">
                  <label>Company Description</label>
                  <p className="company-view-description">
                    {company.description || "No description added yet."}
                  </p>
                </div>

              </div>

              <div className="company-form-actions">
                <button
                  type="button"
                  className="company-edit-btn"
                  onClick={handleEdit}
                >
                  Edit Company Details
                </button>
              </div>

            </div>
          ) : (

            /* EDIT PROFILE FORM */
            <form onSubmit={handleSave}>

              <h3 className="company-section-heading">
                Company Logo
              </h3>

              <div className="company-logo-upload">
                <label>Upload Your Company Logo</label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  disabled={!isEditing}
                />

                <p className="company-logo-hint">
                  Select your company logo (PNG, JPG)
                </p>

                {company.logo && (
                  <div className="company-logo-preview-box">
                    <img
                      src={company.logo}
                      alt="Logo Preview"
                      className="company-logo-preview"
                    />
                    <p>Logo Preview</p>
                  </div>
                )}
              </div>

              <h3 className="company-section-heading">
                Company Information
              </h3>

              <div className="company-form-grid">

                <div className="company-input-group">
                  <label>Company Name *</label>
                  <input
                    type="text"
                    name="companyName"
                    placeholder="Enter company name"
                    value={company.companyName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="company-input-group">
                  <label>Company Email *</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter company email"
                    value={company.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="company-input-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter phone number"
                    value={company.phone}
                    onChange={handleChange}
                  />
                </div>

                <div className="company-input-group">
                  <label>Website</label>
                  <input
                    type="url"
                    name="website"
                    placeholder="https://example.com"
                    value={company.website}
                    onChange={handleChange}
                  />
                </div>

                <div className="company-input-group">
                  <label>Industry</label>
                  <select
                    name="industry"
                    value={company.industry}
                    onChange={handleChange}
                  >
                    <option value="">Select Industry</option>
                    <option value="IT & Software">IT & Software</option>
                    <option value="Education">Education</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Finance">Finance</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="company-input-group">
                  <label>Company Size</label>
                  <select
                    name="companySize"
                    value={company.companySize}
                    onChange={handleChange}
                  >
                    <option value="">Select Company Size</option>
                    <option value="1-10 Employees">1-10 Employees</option>
                    <option value="11-50 Employees">11-50 Employees</option>
                    <option value="51-200 Employees">51-200 Employees</option>
                    <option value="201-500 Employees">201-500 Employees</option>
                    <option value="500+ Employees">500+ Employees</option>
                  </select>
                </div>

                <div className="company-input-group">
                  <label>Location</label>
                  <input
                    type="text"
                    name="location"
                    placeholder="Enter company location"
                    value={company.location}
                    onChange={handleChange}
                  />
                </div>

                <div className="company-input-group">
                  <label>Founded Year</label>
                  <input
                    type="number"
                    name="foundedYear"
                    placeholder="e.g. 2020"
                    value={company.foundedYear}
                    onChange={handleChange}
                  />
                </div>

                <div className="company-input-group full-width">
                  <label>Company Description</label>
                  <textarea
                    name="description"
                    placeholder="Write about your company..."
                    value={company.description}
                    onChange={handleChange}
                    rows="5"
                  />
                </div>

              </div>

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
                  Save Profile
                </button>

              </div>

            </form>
          )}

        </div>
      </div>
    </div>
  );
}

export default MyCompanyProfile;
