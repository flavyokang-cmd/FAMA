import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";
import ReportPhone from "./ReportPhone";
import SearchPhone from "./SearchPhone";
import MyReports from "./MyReports";

import Pricing from "./Pricing";
import Certificates from "./Certificates";
import Verification from "./Verification";
import BusinessCenter from "./BusinessCenter";
import Payment from "./Payment";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* AUTHENTICATION */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* MAIN DASHBOARD */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* PHONE SERVICES */}
        <Route path="/report-phone" element={<ReportPhone />} />
        <Route path="/search-phone" element={<SearchPhone />} />
        <Route path="/my-reports" element={<MyReports />} />

        {/* FAMA SERVICES */}
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/verification" element={<Verification />} />
        <Route path="/certificates" element={<Certificates />} />
        <Route path="/business-center" element={<BusinessCenter />} />

        {/* PAYMENT */}
        <Route path="/payment" element={<Payment />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;