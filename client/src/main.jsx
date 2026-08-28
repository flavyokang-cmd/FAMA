import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import App from "./App.jsx";
import Register from "./Register.jsx";
import Login from "./Login.jsx";
import Dashboard from "./Dashboard.jsx";
import ReportPhone from "./ReportPhone.jsx";
import SearchPhone from "./SearchPhone.jsx";
import MyReports from "./MyReports.jsx";

import "./index.css";

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>

        {/* Home Page */}
        <Route path="/" element={<App />} />

        {/* Authentication */}
        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        {/* Report Phone */}
        <Route
          path="/report-phone"
          element={<ReportPhone />}
        />

        {/* Search Phone */}
        <Route
          path="/search-phone"
          element={<SearchPhone />}
        />

        {/* My Reports */}
        <Route
          path="/my-reports"
          element={<MyReports />}
        />

        {/* Unknown pages go Home */}
        <Route
          path="*"
          element={<App />}
        />

      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);