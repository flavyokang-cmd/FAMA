import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [access, setAccess] = useState(null);

  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("fama_user");

    if (!storedUser) {
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);

      fetchReports(parsedUser.id);
      fetchAccess(parsedUser.id);
    } catch (error) {
      console.error("Invalid user information:", error);
      localStorage.removeItem("fama_user");
      navigate("/login");
    }
  }, [navigate]);

  // =====================================================
  // FETCH REPORTS
  // =====================================================

  const fetchReports = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/reports"
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setReports(data.reports || []);
      }
    } catch (error) {
      console.error("Unable to load reports:", error);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // FETCH ACCESS
  // =====================================================

  const fetchAccess = async (userId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/access/${userId}`
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setAccess(data.access);
      } else {
        setAccess(null);
      }
    } catch (error) {
      console.error("Unable to load account access:", error);
      setAccess(null);
    }
  };

  // =====================================================
  // NAVIGATION
  // =====================================================

  const handleNavigate = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("fama_user");
    localStorage.removeItem("fama_selected_plan");

    navigate("/login");
  };

  // =====================================================
  // DATE FORMAT
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // =====================================================
  // ACCESS TITLE
  // =====================================================

  const getAccessTitle = () => {
    if (!access || !access.hasAccess) {
      return "Access Expired";
    }

    if (access.accessType === "trial") {
      return "Free Trial";
    }

    if (access.accessType === "subscription") {
      return "Weekly Access";
    }

    return "Account Access";
  };

  // =====================================================
  // ACCESS MESSAGE
  // =====================================================

  const getAccessMessage = () => {
    if (!access || !access.hasAccess) {
      return "Your FAMA access has expired. Renew your access to continue using protected services.";
    }

    const days = access.daysRemaining;

    if (access.accessType === "trial") {
      if (days === 1) {
        return "Your free trial expires tomorrow.";
      }

      return `Your free trial expires in ${days} days.`;
    }

    if (access.accessType === "subscription") {
      if (days === 1) {
        return "Your current access expires tomorrow.";
      }

      return `Your current access expires in ${days} days.`;
    }

    return `You have ${days} days of access remaining.`;
  };

  // =====================================================
  // ACCESS STATUS CLASS
  // =====================================================

  const getAccessClass = () => {
    if (!access || !access.hasAccess) {
      return "access-expired";
    }

    if (access.daysRemaining <= 1) {
      return "access-warning";
    }

    return "access-active";
  };

  // =====================================================
  // STATISTICS
  // =====================================================

  const totalReports = reports.length;

  const reportedCount = reports.filter(
    (report) => report.status === "Reported"
  ).length;

  const underReviewCount = reports.filter(
    (report) => report.status === "Under Review"
  ).length;

  const recoveredCount = reports.filter(
    (report) => report.status === "Recovered"
  ).length;

  const recentReports = reports.slice(0, 5);

  // =====================================================
  // LOADING
  // =====================================================

  if (!user) {
    return (
      <div className="dashboard-loading">
        Loading FAMA...
      </div>
    );
  }

  // =====================================================
  // DASHBOARD
  // =====================================================

  return (
    <div className="dashboard">

      {/* =================================================
          TOP NAVIGATION
      ================================================= */}

      <header className="topbar">

        <div className="brand-area">
          <div className="brand-name">
            FAMA
          </div>

          <div className="brand-description">
            Phone Security System
          </div>
        </div>

        <div className="topbar-right">

          <div className="user-name">
            {user.full_name}
          </div>

          <button
            className="menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            MENU
          </button>

        </div>

        {/* =================================================
            POPUP MENU
        ================================================= */}

        {menuOpen && (
          <div className="menu-popup">

            <button
              onClick={() => handleNavigate("/dashboard")}
            >
              Dashboard
            </button>

            <button
              onClick={() => handleNavigate("/report-phone")}
            >
              Report Phone
            </button>

            <button
              onClick={() => handleNavigate("/search-phone")}
            >
              Search Phone
            </button>

            <button
              onClick={() => handleNavigate("/my-reports")}
            >
              My Reports
            </button>

            <button
              onClick={() => handleNavigate("/pricing")}
            >
              Pricing
            </button>

            <button
              onClick={() => handleNavigate("/verification")}
            >
              Verification
            </button>

            <button
              onClick={() => handleNavigate("/certificates")}
            >
              Certificates
            </button>

            <button
              className="logout-menu-button"
              onClick={handleLogout}
            >
              Logout
            </button>

          </div>
        )}

      </header>

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="dashboard-content">

        {/* WELCOME */}

        <section className="welcome-section">

          <div>
            <p className="section-label">
              FAMA ACCOUNT
            </p>

            <h1>
              Welcome, {user.full_name}
            </h1>

            <p className="welcome-text">
              Manage your phone security reports and
              monitor your account access from one place.
            </p>
          </div>

          <div className="profile-box">

            <div className="profile-initial">
              {user.full_name
                ? user.full_name.charAt(0).toUpperCase()
                : "U"}
            </div>

            <div>
              <strong>{user.full_name}</strong>
              <span>{user.email}</span>
            </div>

          </div>

        </section>

        {/* =================================================
            ACCESS NOTIFICATION
        ================================================= */}

        <section className={`access-card ${getAccessClass()}`}>

          <div className="access-left">

            <p className="access-label">
              ACCOUNT ACCESS
            </p>

            <h2>
              {getAccessTitle()}
            </h2>

            <p className="access-message">
              {getAccessMessage()}
            </p>

            {access && access.accessEndsAt && (
              <p className="access-date">
                Access ends on{" "}
                <strong>
                  {formatDate(access.accessEndsAt)}
                </strong>
              </p>
            )}

          </div>

          <div className="access-right">

            {access && access.hasAccess ? (
              <>
                <div className="days-number">
                  {access.daysRemaining}
                </div>

                <div className="days-label">
                  {access.daysRemaining === 1
                    ? "DAY LEFT"
                    : "DAYS LEFT"}
                </div>

                {access.accessType === "trial" && (
                  <button
                    className="renew-button"
                    onClick={() => navigate("/pricing")}
                  >
                    View Plans
                  </button>
                )}
              </>
            ) : (
              <>
                <div className="expired-text">
                  EXPIRED
                </div>

                <button
                  className="renew-button"
                  onClick={() => navigate("/pricing")}
                >
                  Renew Access
                </button>
              </>
            )}

          </div>

        </section>

        {/* =================================================
            EXPIRATION NOTICE
        ================================================= */}

        {access &&
          access.hasAccess &&
          access.daysRemaining <= 2 && (
            <div className="expiration-notice">

              <strong>
                Access Reminder
              </strong>

              <span>
                {access.daysRemaining === 1
                  ? "Your access expires tomorrow. Renew for 5,000 FCFA to continue."
                  : "Your access is almost finished. Consider renewing before it expires."}
              </span>

              <button
                onClick={() => navigate("/pricing")}
              >
                Renew
              </button>

            </div>
          )}

        {/* =================================================
            OVERVIEW
        ================================================= */}

        <section className="section-block">

          <div className="section-heading">

            <div>
              <p className="section-label">
                OVERVIEW
              </p>

              <h2>
                Report Activity
              </h2>
            </div>

            <button
              className="refresh-button"
              onClick={() => {
                fetchReports();
                if (user?.id) {
                  fetchAccess(user.id);
                }
              }}
            >
              Refresh
            </button>

          </div>

          <div className="stats-grid">

            <div className="stat-card">
              <span>Total Reports</span>
              <strong>{totalReports}</strong>
            </div>

            <div className="stat-card">
              <span>Reported</span>
              <strong>{reportedCount}</strong>
            </div>

            <div className="stat-card">
              <span>Under Review</span>
              <strong>{underReviewCount}</strong>
            </div>

            <div className="stat-card">
              <span>Recovered</span>
              <strong>{recoveredCount}</strong>
            </div>

          </div>

        </section>

        {/* =================================================
            QUICK ACTIONS
        ================================================= */}

        <section className="section-block">

          <div className="section-heading">

            <div>
              <p className="section-label">
                QUICK ACTIONS
              </p>

              <h2>
                Phone Management
              </h2>
            </div>

          </div>

          <div className="actions-grid">

            <button
              className="action-card"
              onClick={() => navigate("/report-phone")}
            >
              <span className="action-title">
                Report Phone
              </span>

              <span className="action-description">
                Register a lost or stolen phone.
              </span>
            </button>

            <button
              className="action-card"
              onClick={() => navigate("/search-phone")}
            >
              <span className="action-title">
                Search Phone
              </span>

              <span className="action-description">
                Search reported phones using available information.
              </span>
            </button>

            <button
              className="action-card"
              onClick={() => navigate("/my-reports")}
            >
              <span className="action-title">
                My Reports
              </span>

              <span className="action-description">
                View and manage your phone reports.
              </span>
            </button>

          </div>

        </section>

        {/* =================================================
            FAMA SERVICES
        ================================================= */}

        <section className="section-block">

          <div className="section-heading">

            <div>
              <p className="section-label">
                FAMA SERVICES
              </p>

              <h2>
                Security Services
              </h2>
            </div>

          </div>

          <div className="services-grid">

            <button
              className="service-card"
              onClick={() => navigate("/report-phone")}
            >
              <h3>
                Phone Protection
              </h3>

              <p>
                Report and manage lost or stolen phones.
              </p>
            </button>

            <button
              className="service-card"
              onClick={() => navigate("/search-phone")}
            >
              <h3>
                Phone Search
              </h3>

              <p>
                Search FAMA records for reported devices.
              </p>
            </button>

            <button
              className="service-card"
              onClick={() => navigate("/verification")}
            >
              <h3>
                Phone Verification
              </h3>

              <p>
                Verify the status of a phone before making a decision.
              </p>
            </button>

            <button
              className="service-card"
              onClick={() => navigate("/certificates")}
            >
              <h3>
                Certificates
              </h3>

              <p>
                Access available FAMA phone certificates.
              </p>
            </button>

          </div>

        </section>

        {/* =================================================
            RECENT REPORTS
        ================================================= */}

        <section className="section-block">

          <div className="section-heading">

            <div>
              <p className="section-label">
                ACTIVITY
              </p>

              <h2>
                Recent Reports
              </h2>
            </div>

            <button
              className="view-all-button"
              onClick={() => navigate("/my-reports")}
            >
              View All
            </button>

          </div>

          <div className="reports-container">

            {loading ? (
              <div className="empty-message">
                Loading reports...
              </div>
            ) : recentReports.length === 0 ? (
              <div className="empty-message">

                <h3>
                  No reports yet
                </h3>

                <p>
                  You have not submitted any phone reports.
                </p>

                <button
                  onClick={() => navigate("/report-phone")}
                >
                  Report a Phone
                </button>

              </div>
            ) : (
              <div className="reports-table-wrapper">

                <table className="reports-table">

                  <thead>
                    <tr>
                      <th>Phone</th>
                      <th>IMEI</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>

                  <tbody>

                    {recentReports.map((report) => (
                      <tr key={report.id}>

                        <td>
                          <strong>
                            {report.brand} {report.model}
                          </strong>
                        </td>

                        <td>
                          {report.imei}
                        </td>

                        <td>
                          {report.incident_location}
                        </td>

                        <td>
                          <span
                            className={`status status-${String(
                              report.status || ""
                            )
                              .toLowerCase()
                              .replace(/\s+/g, "-")}`}
                          >
                            {report.status}
                          </span>
                        </td>

                        <td>
                          {formatDate(report.incident_date)}
                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

              </div>
            )}

          </div>

        </section>

      </main>

      {/* =================================================
          FOOTER
      ================================================= */}

      <footer className="dashboard-footer">

        <div>
          <strong>FAMA</strong>
          <span>
            Phone Security System
          </span>
        </div>

        <p>
          Secure reporting and phone protection platform.
        </p>

        <p>
          © {new Date().getFullYear()} FAMA. All rights reserved.
        </p>

      </footer>

    </div>
  );
}

export default Dashboard;