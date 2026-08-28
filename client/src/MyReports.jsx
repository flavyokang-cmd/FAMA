import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MyReports.css";

function MyReports() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("fama_user");

    if (!savedUser) {
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);

      setUser(parsedUser);
      fetchReports(parsedUser.id);
    } catch (error) {
      console.error("User data error:", error);

      localStorage.removeItem("fama_user");
      navigate("/login");
    }
  }, [navigate]);

  const fetchReports = async (userId) => {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/my-reports/${userId}`
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setReports(data.reports || []);
      } else {
        setMessage(
          data.message || "Failed to load your reports."
        );
      }
    } catch (error) {
      console.error("Fetch reports error:", error);

      setMessage(
        "Unable to connect to the FAMA server."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const handleDelete = async (reportId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this report?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/reports/${reportId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_id: user.id,
          }),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setReports((currentReports) =>
          currentReports.filter(
            (report) => report.id !== reportId
          )
        );

        setMessage("Report deleted successfully!");
      } else {
        setMessage(
          data.message ||
          "Failed to delete the report."
        );
      }
    } catch (error) {
      console.error("Delete error:", error);

      setMessage(
        "Unable to connect to the FAMA server."
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("fama_user");
    navigate("/");
  };

  if (!user) {
    return (
      <div className="myreports-loading">
        Loading...
      </div>
    );
  }

  return (
    <div className="myreports-page">

      <header className="myreports-navbar">

        <div
          className="myreports-logo"
          onClick={() => handleNavigate("/dashboard")}
        >
          <div className="myreports-logo-mark">
            F
          </div>

          <div>
            <h2>FAMA</h2>
            <p>PHONE SECURITY</p>
          </div>
        </div>

        <div className="myreports-menu-container">

          <button
            className="myreports-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            ☰
          </button>

          {menuOpen && (
            <div className="myreports-dropdown">

              <button
                onClick={() =>
                  handleNavigate("/dashboard")
                }
              >
                Dashboard
              </button>

              <button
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
                className="active-dropdown"
                onClick={() =>
                  handleNavigate("/my-reports")
                }
              >
                My Reports
              </button>

              <button
                onClick={() =>
                  handleNavigate("/")
                }
              >
                Home
              </button>

              <div className="myreports-dropdown-divider"></div>

              <button
                className="myreports-logout"
                onClick={handleLogout}
              >
                Logout
              </button>

            </div>
          )}

        </div>

      </header>

      <main className="myreports-main">

        <section className="myreports-heading">

          <div>

            <p className="myreports-label">
              MY PHONE REPORTS
            </p>

            <h1>
              Your Reported Phones
            </h1>

            <p className="myreports-description">
              View and manage all stolen or lost
              phones you have reported to the
              FAMA security system.
            </p>

          </div>

          <div className="myreports-user">

            <div className="myreports-avatar">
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

        <section className="reports-summary">

          <div className="summary-card">

            <span>TOTAL REPORTS</span>

            <h2>{reports.length}</h2>

            <p>
              Phones you have reported
            </p>

          </div>

          <div className="summary-card">

            <span>REPORTED</span>

            <h2>
              {
                reports.filter(
                  (report) =>
                    report.status === "Reported"
                ).length
              }
            </h2>

            <p>
              Active phone reports
            </p>

          </div>

          <div className="summary-card">

            <span>UNDER REVIEW</span>

            <h2>
              {
                reports.filter(
                  (report) =>
                    report.status === "Under Review"
                ).length
              }
            </h2>

            <p>
              Reports being reviewed
            </p>

          </div>

          <div className="summary-card">

            <span>RECOVERED</span>

            <h2>
              {
                reports.filter(
                  (report) =>
                    report.status === "Recovered"
                ).length
              }
            </h2>

            <p>
              Successfully recovered
            </p>

          </div>

        </section>

        <section className="myreports-content">

          <div className="myreports-content-header">

            <div>

              <p>PHONE RECORDS</p>

              <h2>
                All Your Reports
              </h2>

            </div>

            <button
              className="refresh-reports-btn"
              onClick={() =>
                fetchReports(user.id)
              }
            >
              Refresh
            </button>

          </div>

          {message && (
            <div className="myreports-message">
              {message}
            </div>
          )}

          {loading ? (

            <div className="myreports-empty">

              <div className="empty-number">
                ...
              </div>

              <h2>
                Loading Reports
              </h2>

              <p>
                Please wait while we load your
                phone reports.
              </p>

            </div>

          ) : reports.length === 0 ? (

            <div className="myreports-empty">

              <div className="empty-number">
                00
              </div>

              <h2>
                No Reports Yet
              </h2>

              <p>
                You have not reported any stolen
                or lost phones yet.
              </p>

              <button
                className="create-report-btn"
                onClick={() =>
                  handleNavigate("/report-phone")
                }
              >
                Report a Phone →
              </button>

            </div>

          ) : (

            <div className="myreports-grid">

              {reports.map((report) => (

                <article
                  className="myreport-card"
                  key={report.id}
                >

                  <div className="myreport-card-header">

                    <div className="report-phone-mark">
                      F
                    </div>

                    <div className="myreport-title">

                      <h2>
                        {report.brand} {report.model}
                      </h2>

                      <p>
                        IMEI: {report.imei}
                      </p>

                    </div>

                    <span
                      className={`myreport-status status-${(
                        report.status || "Reported"
                      )
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {report.status || "Reported"}
                    </span>

                  </div>

                  <div className="myreport-details">

                    <div className="detail-item">

                      <span>COLOR</span>

                      <strong>
                        {report.color || "Not provided"}
                      </strong>

                    </div>

                    <div className="detail-item">

                      <span>PHONE NUMBER</span>

                      <strong>
                        {report.phone_number ||
                          "Not provided"}
                      </strong>

                    </div>

                    <div className="detail-item">

                      <span>INCIDENT DATE</span>

                      <strong>
                        {report.incident_date
                          ? new Date(
                              report.incident_date
                            ).toLocaleDateString()
                          : "Not provided"}
                      </strong>

                    </div>

                    <div className="detail-item">

                      <span>LOCATION</span>

                      <strong>
                        {report.incident_location ||
                          "Not provided"}
                      </strong>

                    </div>

                  </div>

                  {report.description && (

                    <div className="myreport-description">

                      <span>
                        ADDITIONAL INFORMATION
                      </span>

                      <p>
                        {report.description}
                      </p>

                    </div>

                  )}

                  <div className="myreport-actions">

                    <button
                      className="delete-report-btn"
                      onClick={() =>
                        handleDelete(report.id)
                      }
                    >
                      Delete Report
                    </button>

                  </div>

                </article>

              ))}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default MyReports;