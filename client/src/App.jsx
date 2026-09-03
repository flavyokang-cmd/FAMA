import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";
import ReportPhone from "./ReportPhone";
import SearchPhone from "./SearchPhone";
import MyReports from "./MyReports";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* HOME */}
        <Route path="/" element={<Login />} />

        {/* AUTHENTICATION */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* DASHBOARD */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* PHONE REPORTING */}
        <Route path="/report-phone" element={<ReportPhone />} />

        {/* PHONE SEARCH */}
        <Route path="/search-phone" element={<SearchPhone />} />

        {/* MY REPORTS */}
        <Route path="/my-reports" element={<MyReports />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;