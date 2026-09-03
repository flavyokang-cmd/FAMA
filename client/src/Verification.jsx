import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Monetization.css";

export default function Verification() {
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [type, setType] = useState("IMEI");
  const [result, setResult] = useState(null);

  const handleVerify = (e) => {
    e.preventDefault();

    if (!identifier.trim()) {
      alert("Please enter an IMEI or phone number.");
      return;
    }

    // Demo result.
    // Replace this with your backend verification API later.
    setResult({
      status: "Not Found",
      message:
        "This device was not found in the current FAMA reported-device database.",
      date: new Date().toLocaleDateString(),
    });
  };

  return (
    <div className="monetization-page">
      <div className="monetization-header">
        <button className="back-btn" onClick={() => navigate("/dashboard")}>
          ← Dashboard
        </button>

        <div>
          <span className="security-label">🛡 FAMA SECURITY</span>
          <h1>Verify a Phone</h1>
          <p>Check whether a phone has been reported in FAMA.</p>
        </div>
      </div>

      <div className="verification-card">
        <div className="card-icon">🔍</div>

        <h2>Device Verification</h2>

        <p className="card-description">
          Enter an IMEI number or phone number to check the FAMA database.
        </p>

        <form onSubmit={handleVerify}>
          <label>Search Type</label>

          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="IMEI">IMEI Number</option>
            <option value="PHONE">Phone Number</option>
          </select>

          <label>
            {type === "IMEI" ? "IMEI Number" : "Phone Number"}
          </label>

          <input
            type="text"
            placeholder={
              type === "IMEI"
                ? "Enter 15-digit IMEI"
                : "Enter phone number"
            }
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />

          <button className="primary-btn" type="submit">
            🔎 Verify Device
          </button>
        </form>

        {result && (
          <div className="verification-result">
            <div className="result-status">
              <span>●</span>
              {result.status}
            </div>

            <p>{result.message}</p>

            <small>Checked: {result.date}</small>
          </div>
        )}
      </div>

      <div className="info-grid">
        <div className="info-box">
          <span>🛡</span>
          <h3>Privacy Protected</h3>
          <p>
            FAMA does not expose the personal information of people who submit
            reports.
          </p>
        </div>

        <div className="info-box">
          <span>📱</span>
          <h3>IMEI Verification</h3>
          <p>
            Use the IMEI printed on the phone, box, or available device
            information.
          </p>
        </div>

        <div className="info-box">
          <span>⚡</span>
          <h3>Fast Results</h3>
          <p>
            Get a clear result from the FAMA reported-device database.
          </p>
        </div>
      </div>
    </div>
  );
}