import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";

function App() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("fama_user");

    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        localStorage.removeItem("fama_user");
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("fama_user");
    setUser(null);
    navigate("/");
  };

  return (
    <div className="home">

      {/* ================= NAVBAR ================= */}

      <nav className="navbar">

        <div
          className="brand"
          onClick={() => navigate("/")}
        >
          <div className="brand-icon">🛡️</div>

          <div>
            <h2>FAMA</h2>
            <span>Phone Security System</span>
          </div>
        </div>

        <div className="nav-links">

          <button
            className="nav-home"
            onClick={() => navigate("/")}
          >
            Home
          </button>

          {user ? (
            <>
              <span className="user-name">
                👤 {user.full_name}
              </span>

              <button
                className="nav-dashboard"
                onClick={() => navigate("/dashboard")}
              >
                Dashboard
              </button>

              <button
                className="nav-logout"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="nav-login"
                onClick={() => navigate("/login")}
              >
                Login
              </button>

              <button
                className="nav-register"
                onClick={() => navigate("/register")}
              >
                Register
              </button>
            </>
          )}

        </div>

      </nav>

      {/* ================= HERO ================= */}

      <main className="hero">

        <div className="hero-content">

          <div className="security-badge">
            🛡️ SECURE PHONE REPORTING
          </div>

          <h1>
            Report. Search.
            <span> Protect.</span>
          </h1>

          <p>
            FAMA is a secure platform designed to help
            users report stolen or lost phones and search
            reported devices using an IMEI number or phone
            number.
          </p>

          <div className="hero-buttons">

            {user ? (
              <>
                <button
                  className="primary-btn"
                  onClick={() => navigate("/report-phone")}
                >
                  🚨 Report a Phone
                </button>

                <button
                  className="secondary-btn"
                  onClick={() => navigate("/search-phone")}
                >
                  🔍 Search a Phone
                </button>
              </>
            ) : (
              <>
                <button
                  className="primary-btn"
                  onClick={() => navigate("/register")}
                >
                  Get Started
                </button>

                <button
                  className="secondary-btn"
                  onClick={() => navigate("/search-phone")}
                >
                  🔍 Search a Phone
                </button>
              </>
            )}

          </div>

        </div>

        <div className="hero-visual">

          <div className="shield-circle">
            🛡️
          </div>

          <div className="phone-card">
            <div className="phone-card-icon">
              📱
            </div>

            <div>
              <strong>Phone Protection</strong>
              <p>Report and track stolen devices</p>
            </div>
          </div>

        </div>

      </main>

      {/* ================= FEATURES ================= */}

      <section className="features">

        <div className="section-title">
          <p>HOW FAMA WORKS</p>

          <h2>
            A simple way to protect your phone
          </h2>
        </div>

        <div className="feature-grid">

          <div className="feature-card">
            <div className="feature-icon">📝</div>

            <h3>Report</h3>

            <p>
              Submit information about your stolen or lost
              phone, including its IMEI and incident details.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔍</div>

            <h3>Search</h3>

            <p>
              Search the FAMA database using an IMEI number
              or phone number to check if a device has been
              reported.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🛡️</div>

            <h3>Protect</h3>

            <p>
              Help create a safer community by making stolen
              and lost phones easier to identify.
            </p>
          </div>

        </div>

      </section>

      {/* ================= CTA ================= */}

      <section className="home-cta">

        <h2>
          Lost or stolen phone?
        </h2>

        <p>
          Report it quickly and keep its information safely
          recorded in the FAMA system.
        </p>

        <button
          className="primary-btn"
          onClick={() =>
            user
              ? navigate("/report-phone")
              : navigate("/register")
          }
        >
          🚨 Report Your Phone
        </button>

      </section>

      {/* ================= FOOTER ================= */}

      <footer className="footer">

        <div>
          <h3>🛡️ FAMA</h3>

          <p>
            A stolen and lost phone reporting system.
          </p>
        </div>

        <p>
          © 2026 FAMA. All rights reserved.
        </p>

      </footer>

    </div>
  );
}

export default App;