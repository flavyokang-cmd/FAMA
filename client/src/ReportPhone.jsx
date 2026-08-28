import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ReportPhone.css";

function ReportPhone() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const [formData, setFormData] = useState({
    brand: "",
    model: "",
    color: "",
    imei: "",
    phone_number: "",
    incident_date: "",
    incident_location: "",
    description: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [serverOnline, setServerOnline] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("fama_user");

    if (!savedUser) {
      navigate("/login");
      return;
    }

    try {
      setUser(JSON.parse(savedUser));
      checkServer();
    } catch (error) {
      console.error("User data error:", error);
      localStorage.removeItem("fama_user");
      navigate("/login");
    }
  }, [navigate]);

  const checkServer = async () => {
    try {
      const response = await fetch("http://localhost:5000/");
      setServerOnline(response.ok);
    } catch (error) {
      setServerOnline(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const handleNavigate = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const validateForm = () => {
    const cleanImei = formData.imei.replace(/\s/g, "");

    if (!/^\d{15}$/.test(cleanImei)) {
      setMessageType("error");
      setMessage(
        "Please enter a valid 15-digit IMEI number."
      );
      return false;
    }

    if (
      formData.phone_number &&
      formData.phone_number.trim().length < 6
    ) {
      setMessageType("error");
      setMessage(
        "Please enter a valid phone number."
      );
      return false;
    }

    if (!formData.incident_date) {
      setMessageType("error");
      setMessage(
        "Please select the date of the incident."
      );
      return false;
    }

    const selectedDate = new Date(formData.incident_date);
    const today = new Date();

    today.setHours(23, 59, 59, 999);

    if (selectedDate > today) {
      setMessageType("error");
      setMessage(
        "The incident date cannot be in the future."
      );
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      setMessageType("error");
      setMessage("Please log in again.");
      return;
    }

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setMessage("");
    setMessageType("");

    try {
      const cleanImei = formData.imei.replace(/\s/g, "");

      const response = await fetch(
        "http://localhost:5000/api/reports",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...formData,
            imei: cleanImei,
            user_id: user.id,
          }),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setMessageType("success");

        setMessage(
          "Phone report submitted successfully! Redirecting to My Reports..."
        );

        setFormData({
          brand: "",
          model: "",
          color: "",
          imei: "",
          phone_number: "",
          incident_date: "",
          incident_location: "",
          description: "",
        });

        setTimeout(() => {
          navigate("/my-reports");
        }, 1500);
      } else {
        setMessageType("error");

        setMessage(
          data.message ||
          "Failed to submit the phone report."
        );
      }
    } catch (error) {
      console.error("Report submission error:", error);

      setServerOnline(false);
      setMessageType("error");

      setMessage(
        "Unable to connect to the FAMA server. Make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("fama_user");
    navigate("/");
  };

  if (!user) {
    return (
      <div className="report-loading">
        Loading...
      </div>
    );
  }

  return (
    <div className="report-page">

      <header className="report-navbar">

        <div
          className="report-logo"
          onClick={() => handleNavigate("/dashboard")}
        >
          <div className="report-logo-mark">
            F
          </div>

          <div>
            <h2>FAMA</h2>
            <p>PHONE SECURITY</p>
          </div>
        </div>

        <div className="report-menu-container">

          <button
            type="button"
            className="report-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            ☰
          </button>

          {menuOpen && (
            <div className="report-dropdown">

              <button
                onClick={() =>
                  handleNavigate("/dashboard")
                }
              >
                Dashboard
              </button>

              <button
                className="active-dropdown"
                onClick={() =>
                  handleNavigate("/report-phone")
                }
              >
                Report Phone
              </button>

              <button
                onClick={() =>
                  handleNavigate("/search-phone")
                }
              >
                Search Phone
              </button>

              <button
                onClick={() =>
                  handleNavigate("/my-reports")
                }
              >
                My Reports
              </button>

              <button
                onClick={() => handleNavigate("/")}
              >
                Home
              </button>

              <div className="report-dropdown-divider"></div>

              <button
                className="report-logout"
                onClick={handleLogout}
              >
                Logout
              </button>

            </div>
          )}

        </div>

      </header>

      <main className="report-main">

        <section className="report-heading">

          <div className="report-heading-content">

            <div className="report-heading-label-row">

              <p className="report-label">
                PHONE REPORTING
              </p>

              <span
                className={`server-status ${
                  serverOnline
                    ? "server-online"
                    : "server-offline"
                }`}
              >
                <span className="server-dot"></span>

                {serverOnline
                  ? "System Online"
                  : "Server Offline"}
              </span>

            </div>

            <h1>
              Report a Lost or Stolen Phone
            </h1>

            <p className="report-description">
              Provide accurate information about the phone
              and the incident to create a report in the
              FAMA security system.
            </p>

          </div>

          <div className="report-user">

            <div className="report-user-avatar">
              {(user.full_name || "U")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <strong>
                {user.full_name || "User"}
              </strong>

              <span>
                {user.email}
              </span>
            </div>

          </div>

        </section>

        {!serverOnline && (
          <div className="server-warning">

            <strong>
              FAMA Server Offline
            </strong>

            <p>
              The application cannot currently connect
              to the backend server. Make sure your
              Node.js server is running on port 5000.
            </p>

            <button
              type="button"
              onClick={checkServer}
            >
              Check Connection Again
            </button>

          </div>
        )}

        <section className="report-info-card">

          <div className="info-number">
            01
          </div>

          <div>
            <h3>
              Phone Information
            </h3>

            <p>
              Enter the details that can help identify
              the missing phone.
            </p>
          </div>

        </section>

        <section className="report-form-card">

          <form
            className="report-form"
            onSubmit={handleSubmit}
          >

            <div className="form-section-title">

              <p>
                DEVICE DETAILS
              </p>

              <h2>
                Tell us about the phone
              </h2>

            </div>

            <div className="report-form-grid">

              <div className="report-form-group">

                <label>
                  Phone Brand
                </label>

                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  placeholder="Samsung, Apple, Tecno..."
                  required
                />

              </div>

              <div className="report-form-group">

                <label>
                  Phone Model
                </label>

                <input
                  type="text"
                  name="model"
                  value={formData.model}
                  onChange={handleChange}
                  placeholder="Example: Galaxy S23"
                  required
                />

              </div>

              <div className="report-form-group">

                <label>
                  Phone Color
                </label>

                <input
                  type="text"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  placeholder="Example: Black"
                  required
                />

              </div>

              <div className="report-form-group">

                <label>
                  IMEI Number
                </label>

                <input
                  type="text"
                  name="imei"
                  value={formData.imei}
                  onChange={handleChange}
                  placeholder="Enter 15-digit IMEI number"
                  inputMode="numeric"
                  maxLength="15"
                  required
                />

                <small>
                  Enter the 15-digit IMEI number of the phone.
                </small>

              </div>

              <div className="report-form-group">

                <label>
                  Phone Number
                  <span className="optional-text">
                    Optional
                  </span>
                </label>

                <input
                  type="tel"
                  name="phone_number"
                  value={formData.phone_number}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />

              </div>

              <div className="report-form-group">

                <label>
                  Date of Incident
                </label>

                <input
                  type="date"
                  name="incident_date"
                  value={formData.incident_date}
                  onChange={handleChange}
                  required
                />

              </div>

            </div>

            <div className="form-section-title incident-title">

              <p>
                INCIDENT DETAILS
              </p>

              <h2>
                What happened?
              </h2>

            </div>

            <div className="report-form-group full-width">

              <label>
                Incident Location
              </label>

              <input
                type="text"
                name="incident_location"
                value={formData.incident_location}
                onChange={handleChange}
                placeholder="Where was the phone lost or stolen?"
                required
              />

            </div>

            <div className="report-form-group full-width">

              <label>
                Additional Description
                <span className="optional-text">
                  Optional
                </span>
              </label>

              <textarea
                name="description"
                rows="6"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe what happened. Include any useful details that may help identify the phone..."
              />

            </div>

            <div className="submit-area">

              <div className="submit-note">

                <span>
                  Important
                </span>

                <p>
                  Please make sure all the information
                  provided is accurate before submitting.
                  You will be redirected to My Reports
                  after successful submission.
                </p>

              </div>

              <button
                type="submit"
                className="submit-report-btn"
                disabled={loading || !serverOnline}
              >
                {loading
                  ? "Submitting Report..."
                  : "Submit Phone Report →"}
              </button>

            </div>

            {message && (
              <div
                className={`form-message ${
                  messageType === "success"
                    ? "message-success"
                    : "message-error"
                }`}
              >
                {message}
              </div>
            )}

          </form>

        </section>

      </main>

    </div>
  );
}

export default ReportPhone;