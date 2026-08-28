import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("fama_user");

    if (!savedUser) {
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);

      setUser(parsedUser);
      fetchReports();
    } catch (error) {
      console.error("User data error:", error);

      localStorage.removeItem("fama_user");
      navigate("/login");
    }
  }, [navigate]);

  const fetchReports = async () => {
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/reports"
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setReports(data.reports || []);
      } else {
        console.error(
          data.message || "Failed to load reports."
        );
      }
    } catch (error) {
      console.error(
        "Error loading reports:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const handleLogout = () => {
    localStorage.removeItem("fama_user");
    navigate("/");
  };

  if (!user) {
    return (
      <div className="dashboard-loading">
        Loading...
      </div>
    );
  }

  const reported = reports.filter(
    (report) =>
      (report.status || "Reported") ===
      "Reported"
  ).length;

  const underReview = reports.filter(
    (report) =>
      report.status === "Under Review"
  ).length;

  const recovered = reports.filter(
    (report) =>
      report.status === "Recovered"
  ).length;

  return (
    <div className="dashboard">

      {/* TOP NAVIGATION */}

      <header className="top-navbar">

        <div
          className="dashboard-logo"
          onClick={() =>
            handleNavigate("/dashboard")
          }
        >

          <div className="logo-mark">
            F
          </div>

          <div>
            <h2>FAMA</h2>

            <p>
              PHONE SECURITY
            </p>
          </div>

        </div>


        {/* MENU */}

        <div className="menu-container">

          <button
            className="menu-button"
            onClick={() =>
              setMenuOpen(!menuOpen)
            }
          >
            ☰
          </button>


          {menuOpen && (

            <div className="dropdown-menu">

              <button
                className="active-dropdown"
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

              <div className="dropdown-divider"></div>

              <button
                className="logout-menu"
                onClick={handleLogout}
              >
                Logout
              </button>

            </div>

          )}

        </div>

      </header>


      {/* MAIN CONTENT */}

      <main className="dashboard-main">


        {/* WELCOME SECTION */}

        <section className="dashboard-top">

          <div>

            <p className="welcome-text">
              DASHBOARD OVERVIEW
            </p>

            <h1>
              Welcome back,{" "}
              {user.full_name || "User"}
            </h1>

            <p className="dashboard-subtitle">
              Monitor phone reports and manage
              security information from one place.
            </p>

          </div>


          {/* USER PROFILE */}

          <div className="profile-box">

            <div className="profile-avatar">
              {(user.full_name || "U")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>

              <strong>
                {user.full_name || "User"}
              </strong>

              <p>
                {user.email}
              </p>

            </div>

          </div>

        </section>


        {/* STATISTICS */}

        <section className="stats-grid">

          <div className="stat-card">

            <p>
              TOTAL REPORTS
            </p>

            <h2>
              {reports.length}
            </h2>

            <span>
              All reports in the system
            </span>

          </div>


          <div className="stat-card">

            <p>
              REPORTED
            </p>

            <h2>
              {reported}
            </h2>

            <span>
              Active phone reports
            </span>

          </div>


          <div className="stat-card">

            <p>
              UNDER REVIEW
            </p>

            <h2>
              {underReview}
            </h2>

            <span>
              Reports being investigated
            </span>

          </div>


          <div className="stat-card">

            <p>
              RECOVERED
            </p>

            <h2>
              {recovered}
            </h2>

            <span>
              Successfully recovered
            </span>

          </div>

        </section>


        {/* QUICK ACTIONS */}

        <section className="quick-actions">

          <div className="section-title">

            <p>
              QUICK ACTIONS
            </p>

            <h2>
              What would you like to do?
            </h2>

          </div>


          <div className="action-grid">


            <button
              className="action-card"
              onClick={() =>
                handleNavigate("/report-phone")
              }
            >

              <div className="action-icon">
                +
              </div>

              <h3>
                Report a Phone
              </h3>

              <p>
                Submit information about a lost
                or stolen phone.
              </p>

              <span>
                Create Report →
              </span>

            </button>


            <button
              className="action-card"
              onClick={() =>
                handleNavigate("/search-phone")
              }
            >

              <div className="action-icon">
                ⌕
              </div>

              <h3>
                Search a Phone
              </h3>

              <p>
                Check whether a phone has already
                been reported in FAMA.
              </p>

              <span>
                Search Now →
              </span>

            </button>


            <button
              className="action-card"
              onClick={() =>
                handleNavigate("/my-reports")
              }
            >

              <div className="action-icon">
                ▤
              </div>

              <h3>
                My Reports
              </h3>

              <p>
                View and manage the phones you
                have personally reported.
              </p>

              <span>
                View Reports →
              </span>

            </button>

          </div>

        </section>


        {/* RECENT REPORTS */}

        <section className="recent-reports">

          <div className="reports-header">

            <div>

              <p>
                PHONE REPORTS
              </p>

              <h2>
                Recent Reports
              </h2>

            </div>


            <button
              className="refresh-btn"
              onClick={fetchReports}
              disabled={loading}
            >
              {loading
                ? "Loading..."
                : "Refresh"}
            </button>

          </div>


          {loading ? (

            <div className="empty-reports">

              <div className="empty-number">
                ...
              </div>

              <h3>
                Loading Reports
              </h3>

              <p>
                Please wait while FAMA loads
                the latest phone reports.
              </p>

            </div>

          ) : reports.length === 0 ? (

            <div className="empty-reports">

              <div className="empty-number">
                00
              </div>

              <h3>
                No Reports Yet
              </h3>

              <p>
                There are currently no phone reports
                in the FAMA security system.
              </p>

              <button
                className="empty-action-btn"
                onClick={() =>
                  handleNavigate("/report-phone")
                }
              >
                Report a Phone →
              </button>

            </div>

          ) : (

            <div className="reports-table-wrapper">

              <table className="reports-table">

                <thead>

                  <tr>

                    <th>
                      Phone
                    </th>

                    <th>
                      IMEI
                    </th>

                    <th>
                      Location
                    </th>

                    <th>
                      Status
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {reports
                    .slice(0, 10)
                    .map((report) => (

                      <tr key={report.id}>

                        <td>

                          <div className="phone-info">

                            <strong>
                              {report.brand || "Unknown"}{" "}
                              {report.model || ""}
                            </strong>

                            <span>
                              {report.color ||
                                "Color not provided"}
                            </span>

                          </div>

                        </td>


                        <td className="imei-cell">

                          {report.imei ||
                            "Not provided"}

                        </td>


                        <td>

                          {report.incident_location ||
                            "Not provided"}

                        </td>


                        <td>

                          <span
                            className={`status status-${(
                              report.status ||
                              "Reported"
                            )
                              .toLowerCase()
                              .replace(/\s+/g, "-")}`}
                          >

                            {report.status ||
                              "Reported"}

                          </span>

                        </td>

                      </tr>

                    ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default Dashboard;