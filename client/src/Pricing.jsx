import React from "react";
import { useNavigate } from "react-router-dom";
import "./Monetization.css";

export default function Pricing() {
  const navigate = useNavigate();

  const individualPlans = [
    {
      name: "Basic",
      price: "Free",
      description: "For individuals who want basic phone protection.",
      features: [
        "Create an account",
        "Report a lost phone",
        "Report a stolen phone",
        "Basic device search",
        "View your reports",
      ],
      button: "Start Free",
      popular: false,
    },
    {
      name: "Verification",
      price: "500 FCFA",
      description: "For users who need a detailed verification.",
      features: [
        "Device verification",
        "IMEI verification request",
        "Verification result",
        "Verification history",
        "Digital verification record",
      ],
      button: "Verify a Phone",
      popular: true,
    },
    {
      name: "Certificate",
      price: "1,000 FCFA",
      description: "For users who need a downloadable record.",
      features: [
        "Device verification",
        "Verification result",
        "Digital certificate",
        "Certificate reference number",
        "Verification history",
      ],
      button: "Get Certificate",
      popular: false,
    },
  ];

  const businessPlans = [
    {
      name: "Starter",
      price: "2,000 FCFA",
      period: "/month",
      description: "For small phone businesses.",
      features: [
        "Business account",
        "Device verification",
        "Verification history",
        "Business dashboard",
      ],
    },
    {
      name: "Business",
      price: "5,000 FCFA",
      period: "/month",
      description: "For growing phone businesses.",
      features: [
        "Everything in Starter",
        "More verification requests",
        "Business reports",
        "Digital certificates",
        "Priority support",
      ],
    },
    {
      name: "Professional",
      price: "10,000 FCFA",
      period: "/month",
      description: "For larger phone businesses.",
      features: [
        "Everything in Business",
        "Advanced dashboard",
        "Large verification allowance",
        "Verification analytics",
        "Priority business support",
      ],
    },
  ];

  return (
    <div className="monetization-page">
      <div className="monetization-header">
        <button className="back-btn" onClick={() => navigate("/dashboard")}>
          ← Dashboard
        </button>

        <div className="center-heading">
          <span className="security-label">🛡 FAMA</span>
          <h1>Simple & Transparent Pricing</h1>
          <p>Protect phones. Verify devices. Build trust.</p>
        </div>
      </div>

      <section className="pricing-section">
        <div className="section-heading">
          <span>👤</span>
          <h2>Individual Plans</h2>
          <p>Choose the service that fits your needs.</p>
        </div>

        <div className="pricing-grid">
          {individualPlans.map((plan) => (
            <div
              className={`price-card ${
                plan.popular ? "popular-card" : ""
              }`}
              key={plan.name}
            >
              {plan.popular && (
                <div className="popular-badge">MOST POPULAR</div>
              )}

              <h3>{plan.name}</h3>

              <div className="price">
                {plan.price}
              </div>

              <p>{plan.description}</p>

              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>✓ {feature}</li>
                ))}
              </ul>

              <button
                className="primary-btn"
                onClick={() => {
                  if (plan.name === "Verification") {
                    navigate("/verification");
                  } else if (plan.name === "Certificate") {
                    navigate("/certificates");
                  } else {
                    navigate("/dashboard");
                  }
                }}
              >
                {plan.button}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="pricing-section business-pricing">
        <div className="section-heading">
          <span>🏢</span>
          <h2>Business Plans</h2>
          <p>Powerful tools for phone shops and businesses.</p>
        </div>

        <div className="pricing-grid">
          {businessPlans.map((plan) => (
            <div className="price-card business-card" key={plan.name}>
              <div className="business-icon">🏢</div>

              <h3>{plan.name}</h3>

              <div className="price">
                {plan.price}
                <small>{plan.period}</small>
              </div>

              <p>{plan.description}</p>

              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>✓ {feature}</li>
                ))}
              </ul>

              <button
                className="secondary-btn"
                onClick={() => navigate("/business-center")}
              >
                Open Business Center
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="pricing-note">
        <strong>🔐 Secure payments</strong>
        <p>
          Payment confirmation should be handled by the FAMA backend before
          paid services are activated.
        </p>
      </div>
    </div>
  );
}