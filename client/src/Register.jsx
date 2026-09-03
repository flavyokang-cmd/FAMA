import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (formData.password !== formData.confirmPassword) {
      setMessage("❌ Passwords do not match.");
      return;
    }

    if (formData.password.length < 6) {
      setMessage("❌ Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            full_name: formData.full_name,
            email: formData.email,
            phone_number: formData.phone_number,
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage(
          "✅ Account created successfully! Redirecting..."
        );

        setTimeout(() => {
          navigate("/login");
        }, 1500);
      } else {
        setMessage(
          `❌ ${data.message || "Registration failed."}`
        );
      }
    } catch (error) {
      console.error(error);
      setMessage(
        "❌ Unable to connect to the FAMA server. Make sure the backend is running."
      );
    }

    setLoading(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#081a33",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "30px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "450px",
          background: "#ffffff",
          padding: "40px",
          borderRadius: "16px",
          boxShadow: "0 15px 50px rgba(0,0,0,0.3)",
        }}
      >
        {/* LOGO */}

        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "50px" }}>
            🛡️
          </div>

          <h1
            style={{
              margin: "5px 0",
              color: "#081a33",
            }}
          >
            FAMA
          </h1>

          <p
            style={{
              color: "#667085",
              marginTop: "5px",
            }}
          >
            Report. Search. Protect.
          </p>
        </div>

        {/* HEADER */}

        <div style={{ marginTop: "30px" }}>
          <h2
            style={{
              color: "#081a33",
              marginBottom: "8px",
            }}
          >
            Create an Account
          </h2>

          <p style={{ color: "#667085" }}>
            Create your FAMA account to manage your phone
            reports.
          </p>
        </div>

        {/* FORM */}

        <form onSubmit={handleSubmit}>
          <label
            style={{
              display: "block",
              marginTop: "20px",
              marginBottom: "7px",
              fontWeight: "bold",
            }}
          >
            Full Name
          </label>

          <input
            type="text"
            name="full_name"
            placeholder="Enter your full name"
            value={formData.full_name}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <label
            style={{
              display: "block",
              marginTop: "18px",
              marginBottom: "7px",
              fontWeight: "bold",
            }}
          >
            Email Address
          </label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <label
            style={{
              display: "block",
              marginTop: "18px",
              marginBottom: "7px",
              fontWeight: "bold",
            }}
          >
            Phone Number
          </label>

          <input
            type="text"
            name="phone_number"
            placeholder="Enter your phone number"
            value={formData.phone_number}
            onChange={handleChange}
            style={inputStyle}
          />

          <label
            style={{
              display: "block",
              marginTop: "18px",
              marginBottom: "7px",
              fontWeight: "bold",
            }}
          >
            Password
          </label>

          <input
            type="password"
            name="password"
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <label
            style={{
              display: "block",
              marginTop: "18px",
              marginBottom: "7px",
              fontWeight: "bold",
            }}
          >
            Confirm Password
          </label>

          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              marginTop: "25px",
              background: loading ? "#8aa4d6" : "#0b63f6",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "bold",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading
              ? "Creating Account..."
              : "Create Account"}
          </button>

          {message && (
            <p
              style={{
                marginTop: "15px",
                textAlign: "center",
                fontWeight: "bold",
              }}
            >
              {message}
            </p>
          )}
        </form>

        {/* LOGIN */}

        <p
          style={{
            textAlign: "center",
            marginTop: "25px",
            color: "#667085",
          }}
        >
          Already have an account?{" "}
          <Link
            to="/login"
            style={{
              color: "#0b63f6",
              fontWeight: "bold",
              textDecoration: "none",
            }}
          >
            Login
          </Link>
        </p>

        {/* BACK */}

        <p style={{ textAlign: "center" }}>
          <Link
            to="/login"
            style={{
              color: "#667085",
              textDecoration: "none",
            }}
          >
            ← Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "13px",
  border: "1px solid #d0d5dd",
  borderRadius: "8px",
  fontSize: "15px",
  outline: "none",
  boxSizing: "border-box",
};

export default Register;