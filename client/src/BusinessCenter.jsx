import React from "react";
import { useNavigate } from "react-router-dom";
import "./Monetization.css";

export default function BusinessCenter() {
  const navigate = useNavigate();

  const businessServices = [
    {
      icon: "🔍",
      title: "Device Verification",
      description:
        "Verify devices against the FAMA reported-device database.",
      action: "Verify Device",
      route: "/verification",
    },
    {
      icon: "📄",
      title: "Digital Certificates",
      description:
        "Access your verification certificates and records.",
      action: "View Certificates",
      route: "/certificates",
    },
    {
      icon: "📊",
      title: "Verification History",
      description:
        "Keep track of your previous device verification requests.",
      action: "View History",
      route: "/verification",
    },
    {
      icon: "💳",
      title: "Subscription",
      description:
        "Choose a FAMA business plan that fits your business.",
      action: "View Plans",
      route: "/pricing",
    },
  ];

  return (
    <div className="monetization-page">
      <div className="monetization-header">
        <button className="back-btn" onClick={() => navigate("/dashboard")}>
          ← Dashboard
        </button>

        <div>
          <span className="security-label">🏢 FAMA BUSINESS</span>
          <h1>Business Center</h1>
          <p>Tools designed for phone businesses.</p>
        </div>
      </div>

      <div className="business-banner">
        <div>
          <span className="banner-label">FAMA FOR BUSINESS</span>
          <h2>Build trust with every device.</h2>
          <p>
            Verify phones, maintain records and provide customers with
            professional verification services.
          </p>
        </div>

        <div className="banner-icon">🛡️</div>
      </div>

      <div className="business-stats">
        <div>
          <span>0</span>
          <p>Verifications</p>
        </div>

        <div>
          <span>0</span>
          <p>Certificates</p>
        </div>

        <div>
          <span>Active</span>
          <p>Account Status</p>
        </div>
      </div>

      <div className="business-services">
        {businessServices.map((service) => (
          <div className="service-card" key={service.title}>
            <div className="service-icon">{service.icon}</div>

            <h3>{service.title}</h3>

            <p>{service.description}</p>

            <button
              className="secondary-btn"
              onClick={() => navigate(service.route)}
            >
              {service.action} →
            </button>
          </div>
        ))}
      </div>

      <div className="business-upgrade">
        <div>
          <span>🚀</span>
          <h2>Grow your FAMA business account</h2>
          <p>
            Upgrade your plan to access additional business verification
            features.
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={() => navigate("/pricing")}
        >
          View Business Plans
        </button>
      </div>
    </div>
  );
}