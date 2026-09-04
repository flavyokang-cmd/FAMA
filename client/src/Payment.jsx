import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Payment.css";

function Payment() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);

  const [provider, setProvider] = useState("mtn");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [paymentReference, setPaymentReference] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const savedUser = localStorage.getItem("fama_user");
    const savedPlan = localStorage.getItem("fama_selected_plan");

    if (!savedUser) {
      navigate("/login");
      return;
    }

    if (!savedPlan) {
      navigate("/pricing");
      return;
    }

    try {
      setUser(JSON.parse(savedUser));
      setSelectedPlan(JSON.parse(savedPlan));
    } catch (err) {
      localStorage.removeItem("fama_user");
      localStorage.removeItem("fama_selected_plan");
      navigate("/login");
    }
  }, [navigate]);

  const formatPhoneNumber = (value) => {
    return value.replace(/\D/g, "").slice(0, 9);
  };

  const isValidCameroonNumber = (number) => {
    return /^(6\d{8}|2\d{8})$/.test(number);
  };

  const createPayment = async () => {
    setError("");
    setSuccess("");

    if (!phoneNumber) {
      setError("Please enter your Mobile Money number.");
      return;
    }

    if (!isValidCameroonNumber(phoneNumber)) {
      setError(
        "Please enter a valid Cameroon Mobile Money number."
      );
      return;
    }

    if (!user) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/payments/create",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_id: user.id,
            provider,
            phone_number: `+237${phoneNumber}`,
            amount: 5000,
            currency: "XAF",
            payment_period_days: 7,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to create payment."
        );
      }

      setPaymentReference(data.reference);
      setPaymentStatus("pending");

      setSuccess(
        "Payment request created. Complete the Mobile Money authorization on your phone."
      );
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the FAMA payment server."
      );
    } finally {
      setLoading(false);
    }
  };

  const checkPaymentStatus = async () => {
    if (!paymentReference) return;

    setChecking(true);
    setError("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/payments/${encodeURIComponent(
          paymentReference
        )}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to check payment status."
        );
      }

      setPaymentStatus(data.payment.status);

      if (data.payment.status === "paid") {
        setSuccess(
          "Payment confirmed. Your FAMA access has been activated for 7 days."
        );

        localStorage.removeItem("fama_selected_plan");

        setTimeout(() => {
          navigate("/dashboard");
        }, 1800);

        return;
      }

      if (data.payment.status === "failed") {
        setError(
          "The payment was not successful. Please try again."
        );
        return;
      }

      setSuccess(
        "Payment is still being processed. Please complete the authorization and check again."
      );
    } catch (err) {
      setError(
        err.message || "Unable to check payment status."
      );
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (!paymentReference) return;

    const interval = setInterval(() => {
      checkPaymentStatus();
    }, 5000);

    return () => clearInterval(interval);
  }, [paymentReference]);

  if (!user || !selectedPlan) {
    return null;
  }

  return (
    <div className="payment-page">

      {/* HEADER */}
      <header className="payment-header">

        <div className="payment-brand">
          <h2>FAMA</h2>
          <span>PHONE SECURITY SYSTEM</span>
        </div>

        <nav className="payment-nav">

          <button onClick={() => navigate("/dashboard")}>
            Dashboard
          </button>

          <button onClick={() => navigate("/pricing")}>
            Pricing
          </button>

          <button onClick={() => navigate("/my-reports")}>
            My Reports
          </button>

          <button
            className="payment-menu"
            onClick={() => navigate("/dashboard")}
          >
            MENU
          </button>

        </nav>

      </header>

      {/* MAIN */}
      <main className="payment-main">

        <section className="payment-hero">

          <span className="payment-label">
            FAMA SUBSCRIPTION
          </span>

          <h1>Activate your access</h1>

          <p>
            Pay 5,000 FCFA to receive another 7 days of
            FAMA access.
          </p>

        </section>

        <section className="payment-layout">

          {/* PAYMENT FORM */}
          <div className="payment-form-card">

            <div className="form-heading">
              <span>MOBILE MONEY PAYMENT</span>

              <h2>Complete your payment</h2>

              <p>
                Select your payment provider and enter the
                number that will authorize the transaction.
              </p>
            </div>

            <div className="form-group">

              <label>Payment provider</label>

              <div className="provider-options">

                <button
                  type="button"
                  className={
                    provider === "mtn"
                      ? "provider-option active"
                      : "provider-option"
                  }
                  onClick={() => setProvider("mtn")}
                >
                  <strong>MTN Mobile Money</strong>
                  <span>Cameroon</span>
                </button>

                <button
                  type="button"
                  className={
                    provider === "orange"
                      ? "provider-option active"
                      : "provider-option"
                  }
                  onClick={() => setProvider("orange")}
                >
                  <strong>Orange Money</strong>
                  <span>Cameroon</span>
                </button>

              </div>

            </div>

            <div className="form-group">

              <label htmlFor="phone">
                Mobile Money number
              </label>

              <div className="phone-input">

                <span>+237</span>

                <input
                  id="phone"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) =>
                    setPhoneNumber(
                      formatPhoneNumber(e.target.value)
                    )
                  }
                  placeholder="Enter your Cameroon number"
                  maxLength="9"
                  disabled={loading || !!paymentReference}
                />

              </div>

              <small>
                Enter the Cameroon number that will authorize
                the payment.
              </small>

            </div>

            {error && (
              <div className="payment-message error-message">
                {error}
              </div>
            )}

            {success && (
              <div className="payment-message success-message">
                {success}
              </div>
            )}

            {!paymentReference ? (
              <button
                className="pay-button"
                onClick={createPayment}
                disabled={loading}
              >
                {loading
                  ? "Preparing payment..."
                  : "Pay 5,000 FCFA"}
              </button>
            ) : (
              <div className="payment-status-area">

                <div className="reference-box">

                  <span>PAYMENT REFERENCE</span>

                  <strong>
                    {paymentReference}
                  </strong>

                </div>

                <div className="pending-status">

                  <span>
                    PAYMENT STATUS
                  </span>

                  <strong>
                    {paymentStatus === "paid"
                      ? "Payment confirmed"
                      : paymentStatus === "failed"
                      ? "Payment failed"
                      : "Waiting for confirmation"}
                  </strong>

                </div>

                {paymentStatus !== "paid" && (
                  <button
                    className="check-button"
                    onClick={checkPaymentStatus}
                    disabled={checking}
                  >
                    {checking
                      ? "Checking..."
                      : "Check Payment Status"}
                  </button>
                )}

              </div>
            )}

          </div>

          {/* SUMMARY */}
          <aside className="payment-summary">

            <span className="summary-label">
              PAYMENT SUMMARY
            </span>

            <div className="summary-price">
              <strong>5,000 FCFA</strong>
              <span>7 days of access</span>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-row">
              <span>Plan</span>
              <strong>Weekly Access</strong>
            </div>

            <div className="summary-row">
              <span>Price</span>
              <strong>5,000 FCFA</strong>
            </div>

            <div className="summary-row">
              <span>Duration</span>
              <strong>7 days</strong>
            </div>

            <div className="summary-row">
              <span>Provider</span>
              <strong>
                {provider === "mtn"
                  ? "MTN Money"
                  : "Orange Money"}
              </strong>
            </div>

            <div className="confirmation-box">

              <span>PAYMENT CONFIRMATION</span>

              <p>
                Your account will be activated only after
                FAMA receives confirmed payment from the
                selected Mobile Money provider.
              </p>

            </div>

          </aside>

        </section>

        {/* INFORMATION */}
        <section className="security-section">

          <div className="security-card">

            <span>01</span>

            <h3>Secure processing</h3>

            <p>
              Payment credentials and provider secrets are
              handled by the FAMA backend, not by the React
              application.
            </p>

          </div>

          <div className="security-card">

            <span>02</span>

            <h3>Automatic activation</h3>

            <p>
              Once a successful payment is verified, FAMA
              automatically adds 7 days to your subscription.
            </p>

          </div>

          <div className="security-card">

            <span>03</span>

            <h3>Payment reference</h3>

            <p>
              Every payment receives a unique FAMA reference
              so its status can be tracked securely.
            </p>

          </div>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="payment-footer">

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

export default Payment;