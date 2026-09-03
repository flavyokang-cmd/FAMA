import React from "react";

function AdminDashboard() {
  return (
    <div style={styles.container}>
      <aside style={styles.sidebar}>
        <h1 style={styles.logo}>FAMA</h1>
        <p style={styles.adminText}>ADMIN PANEL</p>

        <nav style={styles.nav}>
          <button style={styles.navButton}>📊 Dashboard</button>
          <button style={styles.navButton}>📱 Reported Phones</button>
          <button style={styles.navButton}>👥 Users</button>
          <button style={styles.navButton}>⚙️ Settings</button>
        </nav>
      </aside>

      <main style={styles.main}>
        <h2>Admin Dashboard</h2>
        <p style={styles.welcome}>
          Manage FAMA, reported phones, and users from one place.
        </p>

        <div style={styles.cards}>
          <div style={styles.card}>
            <h3>Reported Phones</h3>
            <p style={styles.number}>0</p>
          </div>

          <div style={styles.card}>
            <h3>Total Users</h3>
            <p style={styles.number}>0</p>
          </div>

          <div style={styles.card}>
            <h3>Recovered Phones</h3>
            <p style={styles.number}>0</p>
          </div>

          <div style={styles.card}>
            <h3>Pending Reports</h3>
            <p style={styles.number}>0</p>
          </div>
        </div>

        <section style={styles.section}>
          <h3>Recent Phone Reports</h3>

          <div style={styles.empty}>
            No reported phones available yet.
          </div>
        </section>
      </main>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    background: "#f4f7fb",
    fontFamily: "Arial, sans-serif",
  },

  sidebar: {
    width: "250px",
    background: "#081a33",
    color: "white",
    padding: "30px 20px",
  },

  logo: {
    marginBottom: "5px",
    fontSize: "32px",
  },

  adminText: {
    color: "#9fb3c8",
    fontSize: "12px",
    letterSpacing: "2px",
    marginBottom: "40px",
  },

  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  navButton: {
    background: "transparent",
    color: "white",
    border: "none",
    padding: "14px",
    textAlign: "left",
    cursor: "pointer",
    fontSize: "15px",
    borderRadius: "8px",
  },

  main: {
    flex: 1,
    padding: "40px",
  },

  welcome: {
    color: "#64748b",
    marginBottom: "30px",
  },

  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "40px",
  },

  card: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
  },

  number: {
    fontSize: "32px",
    fontWeight: "bold",
    color: "#081a33",
  },

  section: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
  },

  empty: {
    padding: "30px",
    textAlign: "center",
    color: "#64748b",
    background: "#f8fafc",
    borderRadius: "8px",
  },
};

export default AdminDashboard;