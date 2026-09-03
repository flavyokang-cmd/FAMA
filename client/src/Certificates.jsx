import React from "react";
import { useNavigate } from "react-router-dom";

function Certificates() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#081a33",
        color: "#ffffff",
        fontFamily: "Arial, sans-serif",
        padding: "40px 20px",
      }}
    >
      <div
        style={{
          maxWidth: "900px",
          margin: "0 auto",
        }}
      >
        <button
          onClick={() => navigate("/dashboard")}
          style={{
            background: "transparent",
            border: "1px solid #2d4d73",
            color: "#ffffff",
            padding: "10px 18px",
            borderRadius: "8px",
            cursor: "pointer",
            marginBottom: "40px",
          }}
        >
          ← Dashboard
        </button>

        <div
          style={{
            background: "#0d2442",
            border: "1px solid #1d3b60",
            borderRadius: "18px",
            padding: "50px 30px",
            textAlign: "center",
            boxShadow: "0 15px 40px rgba(0,0,0,0.25)",
          }}
        >
          <div style={{ fontSize: "55px", marginBottom: "15px" }}>
            📜
          </div>

          <h1
            style={{
              fontSize: "36px",
              marginBottom: "12px",
            }}
          >
            FAMA Certificates
          </h1>

          <p
            style={{
              color: "#9fb3c8",
              fontSize: "17px",
              lineHeight: "1.6",
              maxWidth: "650px",
              margin: "0 auto 35px",
            }}
          >
            Your FAMA phone verification certificates will appear
            here after completing an eligible verification.
          </p>

          <div
            style={{
              background: "#081a33",
              border: "1px dashed #315579",
              borderRadius: "14px",
              padding: "35px 20px",
              marginBottom: "30px",
            }}
          >
            <div style={{ fontSize: "40px", marginBottom: "10px" }}>
              📄
            </div>

            <h2>No Certificates Yet</h2>

            <p
              style={{
                color: "#8fa6bd",
                marginBottom: "25px",
              }}
            >
              Verify a phone to become eligible for a FAMA
              verification certificate.
            </p>

            <button
              onClick={() => navigate("/verification")}
              style={{
                background: "#00a8ff",
                color: "#ffffff",
                border: "none",
                padding: "13px 25px",
                borderRadius: "8px",
                fontSize: "15px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              🔍 Verify a Phone
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Certificates;