import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Home from "../pages/Home";
import Register from "../pages/Register";
import Login from "../pages/Login";
import ForgotPassword from "../pages/ForgotPassword"; // ✅ Fixed import
import EncryptDecrypt from "../pages/EncryptDecrypt";
import IntegrityChecker from "../pages/IntegrityChecker";
import NetworkMonitor from "../pages/NetworkMonitor";
import PhishingDetection from "../pages/PhishingDetection";
import Dashboard from "../pages/Dashboard";

export default function AppRouter() {
  const location = useLocation();
  const hideNavbar = ["/register", "/login", "/forgot-password"].includes(location.pathname);

  return (
    <>
      {!hideNavbar && <Navbar />}

      <Routes>
        <Route path="/" element={<Navigate to="/register" replace />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} /> {/* ✅ */}
        <Route path="/home" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/encrypt" element={<EncryptDecrypt />} />
        <Route path="/integrity" element={<IntegrityChecker />} />
        <Route path="/network" element={<NetworkMonitor />} />
        <Route path="/phishing" element={<PhishingDetection />} />
        <Route path="*" element={<Navigate to="/register" replace />} />
      </Routes>
    </>
  );
}
