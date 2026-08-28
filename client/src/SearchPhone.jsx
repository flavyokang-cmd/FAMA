import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SearchPhone.css";

function SearchPhone() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("fama_user");

    if (!savedUser) {
      navigate("/login");
      return;
    }

    try {
      setUser(JSON.parse(savedUser));
    } catch (error) {
      localStorage.removeItem("fama_user");
      navigate("/login");
    }
  }, [navigate]);

  const handleNavigate = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!searchQuery.trim()) {
      setMessageType("warning");
      setMessage(
        "Please enter an IMEI, phone number, brand, model, color, or location."
      );

      setSearchResults([]);
      return;
    }

    setLoading(true);
    setMessage("");
    setMessageType("");
    setSearchResults([]);

    try {
      const response = await fetch(
        `http://localhost:5000/api/search?query=${encodeURIComponent(
          searchQuery.trim()
        )}`
      );

      const data = await response.json();

      if (response.ok && data.found) {
        setSearchResults(data.reports || []);
        setMessageType("success");

        setMessage(
          `${data.count} phone report${
            data.count > 1 ? "s" : ""
          } found in the FAMA system.`
        );
      } else {
        setSearchResults([]);
        setMessageType("empty");

        setMessage(
          data.message ||
          "No matching phone reports were found."
        );
      }
    } catch (error) {
      console.error("Search error:", error);

      setSearchResults([]);
      setMessageType("error");

      setMessage(
        "Unable to connect to the FAMA server."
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
      <div className="search-loading">
        Loading...
      </div>
    );
  }

  return (
    <div className="search-page">

      {/* TOP NAVBAR */}
      <header className="search-navbar">

        <div
          className="search-logo"
          onClick={() => handleNavigate("/dashboard")}
        >
          <div className="search-logo-mark">
            F
          </div>

          <div>
            <h2>FAMA</h2>
            <p>PHONE SECURITY</p>
          </div>
        </div>

        {/* MENU */}
        <div className="search-menu-container">

          <button
            className="search-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            ☰
          </button>

          {menuOpen && (
            <div className="search-dropdown">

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
                className="active-dropdown"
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

              <div className="search-dropdown-divider"></div>

              <button
                className="search-logout"
                onClick={handleLogout}
              >
                Logout
              </button>

            </div>
          )}

        </div>

      </header>

      {/* MAIN CONTENT */}
      <main className="search-main">

        {/* PAGE HEADING */}
        <section className="search-heading">

          <div>
            <p className="search-label">
              PHONE VERIFICATION
            </p>

            <h1>
              Search for a Phone
            </h1>

            <p className="search-description">
              Search the FAMA security database to check
              whether a phone has been reported as lost
              or stolen.
            </p>
          </div>

          <div className="search-user">

            <div className="search-user-avatar">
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

        {/* SEARCH CARD */}
        <section className="search-card">

          <div className="search-card-header">

            <div className="search-number">
              02
            </div>

            <div>
              <h2>
                Phone Verification
              </h2>

              <p>
                Enter any available phone information
                to search the FAMA database.
              </p>
            </div>

          </div>

          <form
            className="fama-search-form"
            onSubmit={handleSearch}
          >

            <input
              type="text"
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
              placeholder="IMEI, phone number, brand, model, color or location..."
            />

            <button
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Searching..."
                : "Search Phone →"}
            </button>

          </form>

          <div className="search-tips">

            <span>
              You can search using:
            </span>

            <p>
              IMEI • Phone Number • Brand • Model • Color • Location
            </p>

          </div>

          {message && (
            <div
              className={`search-message ${messageType}`}
            >
              {message}
            </div>
          )}

        </section>

        {/* RESULTS */}
        {searchResults.length > 0 && (
          <section className="search-results-section">

            <div className="results-header">

              <div>
                <p>
                  SEARCH RESULTS
                </p>

                <h2>
                  Matching Phone Reports
                </h2>
              </div>

              <span className="results-count">
                {searchResults.length} Found
              </span>

            </div>

            <div className="results-grid">

              {searchResults.map((report) => (

                <article
                  className="phone-result-card"
                  key={report.id}
                >

                  {/* CARD HEADER */}
                  <div className="result-card-header">

                    <div className="phone-mark">
                      F
                    </div>

                    <div className="result-title">

                      <h2>
                        {report.brand} {report.model}
                      </h2>

                      <p>
                        Reported in the FAMA system
                      </p>

                    </div>

                    <span
                      className={`result-status status-${(
                        report.status || "Reported"
                      )
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {report.status || "Reported"}
                    </span>

                  </div>

                  {/* DETAILS */}
                  <div className="result-grid">

                    <div className="result-item">
                      <span>Brand</span>
                      <strong>
                        {report.brand || "Not provided"}
                      </strong>
                    </div>

                    <div className="result-item">
                      <span>Model</span>
                      <strong>
                        {report.model || "Not provided"}
                      </strong>
                    </div>

                    <div className="result-item">
                      <span>Color</span>
                      <strong>
                        {report.color || "Not provided"}
                      </strong>
                    </div>

                    <div className="result-item">
                      <span>IMEI Number</span>
                      <strong className="imei-value">
                        {report.imei || "Not provided"}
                      </strong>
                    </div>

                    <div className="result-item">
                      <span>Phone Number</span>
                      <strong>
                        {report.phone_number ||
                          "Not provided"}
                      </strong>
                    </div>

                    <div className="result-item">
                      <span>Incident Location</span>
                      <strong>
                        {report.incident_location ||
                          "Not provided"}
                      </strong>
                    </div>

                    <div className="result-item">
                      <span>Incident Date</span>

                      <strong>
                        {report.incident_date
                          ? new Date(
                              report.incident_date
                            ).toLocaleDateString()
                          : "Not provided"}
                      </strong>
                    </div>

                    <div className="result-item">
                      <span>Report Status</span>

                      <strong>
                        {report.status || "Reported"}
                      </strong>
                    </div>

                  </div>

                  {/* DESCRIPTION */}
                  {report.description && (
                    <div className="result-description">

                      <span>
                        Additional Information
                      </span>

                      <p>
                        {report.description}
                      </p>

                    </div>
                  )}

                </article>
              ))}

            </div>

          </section>
        )}

      </main>

    </div>
  );
}

export default SearchPhone;