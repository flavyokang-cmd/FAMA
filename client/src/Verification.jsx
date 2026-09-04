import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Verification.css";

function Verification() {
  const navigate = useNavigate();

  const [searchType, setSearchType] = useState("imei");
  const [searchValue, setSearchValue] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleVerify = async (e) => {
    e.preventDefault();

    const value = searchValue.trim();

    if (!value) {
      setError(
        searchType === "imei"
          ? "Please enter an IMEI number."
          : "Please enter a phone number."
      );
      setResult(null);
      return;
    }

    if (searchType === "imei") {
      const cleanImei = value.replace(/\D/g, "");

      if (cleanImei.length !== 15) {
        setError("IMEI number must contain exactly 15 digits.");
        setResult(null);
        return;
      }
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        `http://localhost:5000/api/search?query=${encodeURIComponent(value)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to verify the device."
        );
      }

      if (data.success && data.reports && data.reports.length > 0) {
        setResult({
          found: true,
          report: data.reports[0],
        });
      } else {
        setResult({
          found: false,
        });
      }
    } catch (err) {
      console.error("Verification error:", err);
      setError(
        err.message ||
          "Unable to connect to the FAMA server."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchValue("");
    setResult(null);
    setError("");
  };

  return (
    <div className="verification-page">

      {/* TOPBAR */}
      <header className="verification-topbar">

        <div className="verification-brand">
          <strong>FAMA</strong>
          <span>Phone Security System</span>
        </div>

        <div className="verification-nav">

          <button onClick={() => navigate("/dashboard")}>
            Dashboard
          </button>

          <button onClick={() => navigate("/search-phone")}>
            Search Phone
          </button>

          <button onClick={() => navigate("/pricing")}>
            Pricing
          </button>

          <button
            className="verification-menu-button"
            onClick={() => navigate("/dashboard")}
          >
            MENU
          </button>

        </div>

      </header>

      {/* MAIN */}
      <main className="verification-content">

        <section className="verification-header">

          <p className="verification-label">
            DEVICE VERIFICATION
          </p>

          <h1>
            Verify a Device
          </h1>

          <p>
            Enter an IMEI number or phone number to check
            whether a device has been reported in the FAMA
            database.
          </p>

        </section>

        {/* SEARCH CARD */}
        <section className="verification-card">

          <form onSubmit={handleVerify}>

            <div className="form-group">

              <label>
                Search Type
              </label>

              <select
                value={searchType}
                onChange={(e) => {
                  setSearchType(e.target.value);
                  clearSearch();
                }}
              >
                <option value="imei">
                  IMEI Number
                </option>

                <option value="phone">
                  Phone Number
                </option>
              </select>

            </div>

            <div className="form-group">

              <label>
                {searchType === "imei"
                  ? "IMEI Number"
                  : "Phone Number"}
              </label>

              <input
                type={
                  searchType === "imei"
                    ? "text"
                    : "tel"
                }
                value={searchValue}
                onChange={(e) =>
                  setSearchValue(e.target.value)
                }
                placeholder={
                  searchType === "imei"
                    ? "Enter 15-digit IMEI"
                    : "Enter phone number"
                }
              />

            </div>

            {error && (
              <div className="verification-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="verify-button"
              disabled={loading}
            >
              {loading
                ? "Checking Database..."
                : "Verify Device"}
            </button>

          </form>

        </section>

        {/* RESULT */}
        {result && (
          <section
            className={`verification-result ${
              result.found
                ? "result-found"
                : "result-clear"
            }`}
          >

            {result.found ? (
              <>
                <div className="result-heading">
                  <span className="result-status">
                    REPORTED DEVICE
                  </span>

                  <h2>
                    Device Found in FAMA
                  </h2>

                  <p>
                    This device matches a record in the
                    FAMA reported-device database.
                  </p>
                </div>

                <div className="result-details">

                  <div>
                    <span>Brand</span>
                    <strong>
                      {result.report.brand || "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Model</span>
                    <strong>
                      {result.report.model || "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Color</span>
                    <strong>
                      {result.report.color || "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Status</span>
                    <strong>
                      {result.report.status || "Reported"}
                    </strong>
                  </div>

                </div>

                <div className="privacy-result-note">
                  FAMA protects the personal information of
                  people who submit reports. Private user
                  information is not displayed.
                </div>

              </>
            ) : (
              <div className="result-heading">

                <span className="result-status clear-status">
                  NO MATCH FOUND
                </span>

                <h2>
                  Device Not Reported
                </h2>

                <p>
                  No matching reported-device record was
                  found in the FAMA database.
                </p>

              </div>
            )}

            <button
              className="new-search-button"
              onClick={clearSearch}
            >
              New Verification
            </button>

          </section>
        )}

        {/* INFORMATION */}
        <section className="verification-information">

          <div className="information-card">

            <div className="information-number">
              01
            </div>

            <div>
              <h3>
                Privacy Protected
              </h3>

              <p>
                FAMA does not expose the personal information
                of people who submit reports.
              </p>
            </div>

          </div>

          <div className="information-card">

            <div className="information-number">
              02
            </div>

            <div>
              <h3>
                IMEI Verification
              </h3>

              <p>
                Use the IMEI printed on the phone, box, or
                available device information.
              </p>
            </div>

          </div>

          <div className="information-card">

            <div className="information-number">
              03
            </div>

            <div>
              <h3>
                Fast Results
              </h3>

              <p>
                Get a clear result from the FAMA
                reported-device database.
              </p>
            </div>

          </div>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="verification-footer">

        <strong>FAMA</strong>

        <span>
          Phone Security System
        </span>

        <span>
          © {new Date().getFullYear()} FAMA. All rights reserved.
        </span>

      </footer>

    </div>
  );
}

export default Verification;