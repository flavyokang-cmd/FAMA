import React from "react";
import { useNavigate } from "react-router-dom";
import "./Pricing.css";

function Pricing() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("fama_user") || "null");

  const handleStartFree = () => {
    localStorage.setItem(
      "fama_selected_plan",
      JSON.stringify({
        name: "Free Access",
        amount: 0,
        days: 7,
        type: "trial",
      })
    );

    navigate("/dashboard");
  };

  const handleContinue = () => {
    localStorage.setItem(
      "fama_selected_plan",
      JSON.stringify({
        name: "Weekly Access",
        amount: 5000,
        days: 7,
        type: "subscription",
      })
    );

    navigate("/payment");
  };

  const goTo = (path) => {
    navigate(path);
  };

  return (
    <div className="pricing-page">

      {/* HEADER */}
      <header className="pricing-header">
        <div className="pricing-brand">
          <h2>FAMA</h2>
          <span>PHONE SECURITY SYSTEM</span>
        </div>

        <nav className="pricing-nav">
          <button onClick={() => goTo("/dashboard")}>
            Dashboard
          </button>

          <button onClick={() => goTo("/my-reports")}>
            My Reports
          </button>

          <button onClick={() => goTo("/search-phone")}>
            Search Phone
          </button>

          <button
            className="pricing-menu-button"
            onClick={() => goTo("/dashboard")}
          >
            MENU
          </button>
        </nav>
      </header>

      {/* HERO */}
      <main>

        <section className="pricing-hero">
          <div className="pricing-label">FAMA ACCESS PLANS</div>

          <h1>Simple and Transparent Pricing</h1>

          <p>
            Start with seven days of free access. Continue using FAMA
            for 5,000 FCFA every seven days after your free period.
          </p>
        </section>

        {/* TRIAL NOTICE */}
        <section className="trial-notice">
          <div>
            <span className="notice-label">NEW USERS</span>

            <h2>Your first 7 days are free</h2>

            <p>
              No payment is required when you create your account.
              After the first seven days, continued access costs
              5,000 FCFA for each additional seven-day period.
            </p>
          </div>

          <button onClick={handleStartFree}>
            Start Free
          </button>
        </section>

        {/* PRICING CARDS */}
        <section className="plans-section">

          {/* FREE PLAN */}
          <article className="plan-card">

            <div className="plan-top">
              <span className="plan-category">
                STARTER ACCESS
              </span>

              <h2>Free Access</h2>

              <div className="plan-price">
                <strong>FREE</strong>
                <span>/ 7 days</span>
              </div>

              <p>
                Get started with FAMA and access the platform
                for your first seven days.
              </p>
            </div>

            <div className="included-section">
              <span className="included-title">
                INCLUDED
              </span>

              <ul>
                <li>7 days free access</li>
                <li>Report lost or stolen phones</li>
                <li>Search reported phones</li>
                <li>View your reports</li>
                <li>Access the FAMA dashboard</li>
              </ul>
            </div>

            <button
              className="plan-button secondary-button"
              onClick={handleStartFree}
            >
              Start Free Access
            </button>

          </article>

          {/* PAID PLAN */}
          <article className="plan-card recommended-card">

            <div className="recommended-badge">
              RECOMMENDED
            </div>

            <div className="plan-top">
              <span className="plan-category">
                CONTINUED ACCESS
              </span>

              <h2>Weekly Access</h2>

              <div className="plan-price">
                <strong>5,000 FCFA</strong>
                <span>/ 7 days</span>
              </div>

              <p>
                Continue using FAMA after your free period
                with full access for seven days.
              </p>
            </div>

            <div className="included-section">
              <span className="included-title">
                INCLUDED
              </span>

              <ul>
                <li>7 days full access</li>
                <li>Report lost or stolen phones</li>
                <li>Search reported phones</li>
                <li>Manage your reports</li>
                <li>Phone verification</li>
                <li>FAMA certificates</li>
              </ul>
            </div>

            <button
              className="plan-button primary-button"
              onClick={handleContinue}
            >
              Continue for 5,000 FCFA
            </button>

          </article>

        </section>

        {/* HOW IT WORKS */}
        <section className="how-section">

          <div className="section-heading">
            <span>HOW IT WORKS</span>

            <h2>Access FAMA in Three Steps</h2>
          </div>

          <div className="steps-grid">

            <div className="step-card">
              <div className="step-number">01</div>

              <h3>Create an account</h3>

              <p>
                Register on FAMA and receive seven days
                of free access.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">02</div>

              <h3>Use FAMA</h3>

              <p>
                Report, search and manage phone security
                information.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">03</div>

              <h3>Continue for 5,000 FCFA</h3>

              <p>
                After the free period, pay 5,000 FCFA
                for another seven days.
              </p>
            </div>

          </div>

        </section>

        {/* PAYMENT */}
        <section className="payment-section">

          <div className="payment-content">

            <span>PAYMENT</span>

            <h2>Secure Payment Options</h2>

            <p>
              When you continue after your free period,
              you will be directed to the FAMA payment page
              where available payment methods can be selected.
            </p>

          </div>

          <div className="payment-methods">

            <div className="payment-method">
              <strong>MTN Mobile Money</strong>
              <span>Available payment method</span>
            </div>

            <div className="payment-method">
              <strong>Orange Money</strong>
              <span>Available payment method</span>
            </div>

          </div>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="pricing-footer">

        <div>
          <strong>FAMA</strong>
          <span>Phone Security System</span>
        </div>

        <p>
          © 2026 FAMA. Secure phone reporting and verification.
        </p>

      </footer>

    </div>
  );
}

export default Pricing;