import React, { useEffect, useState } from "react";
import { FaLock, FaNetworkWired, FaShieldAlt, FaBug } from "react-icons/fa";

export default function Dashboard() {
  const [integrityData, setIntegrityData] = useState([]);
  const [networkData, setNetworkData] = useState([]);
  const [phishingData, setPhishingData] = useState([]);
  const [encryptionLogs, setEncryptionLogs] = useState([]);

  useEffect(() => {
    setIntegrityData(JSON.parse(localStorage.getItem("integrityData")) || []);
    setNetworkData(JSON.parse(localStorage.getItem("networkData")) || []);
    setPhishingData(JSON.parse(localStorage.getItem("phishingData")) || []);
    setEncryptionLogs(JSON.parse(localStorage.getItem("encryptionLogs")) || []);
  }, []);

  return (
    <>
      <style>{`
        body {
          background: radial-gradient(circle at top left, #0d0d0d, #000);
          color: #fff;
          font-family: 'Poppins', sans-serif;
          margin: 0;
          padding: 0;
        }

        .dashboard-container {
          padding: 50px 80px;
          text-align: center;
          min-height: 100vh;
        }

        .dashboard-title {
          font-size: 3rem;
          margin-bottom: 40px;
          text-shadow: 0 0 20px #00fff2;
          letter-spacing: 2px;
          font-weight: 600;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 30px;
        }

        .dashboard-card {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(0, 255, 255, 0.2);
          box-shadow: 0 0 20px rgba(0, 255, 255, 0.1);
          border-radius: 20px;
          padding: 25px;
          text-align: left;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          backdrop-filter: blur(10px);
        }

        .dashboard-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 0 30px rgba(0, 255, 255, 0.5);
        }

        .dashboard-card h3 {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 1.5rem;
          color: #00fff2;
          margin-bottom: 15px;
        }

        .data-list {
          max-height: 200px;
          overflow-y: auto;
          padding-right: 5px;
        }

        .data-item {
          background: rgba(255, 255, 255, 0.08);
          margin-bottom: 8px;
          padding: 10px;
          border-radius: 10px;
          font-size: 0.9rem;
          color: #ddd;
          line-height: 1.4;
        }

        .empty-message {
          color: #777;
          font-style: italic;
        }

        @keyframes glow {
          0%, 100% { text-shadow: 0 0 15px #00fff2; }
          50% { text-shadow: 0 0 30px #00fff2; }
        }
      `}</style>

      <div className="dashboard-container">
        <h1 className="dashboard-title">🧠 CyberSentinel Dashboard</h1>

        <div className="dashboard-grid">
          {/* File Integrity */}
          <div className="dashboard-card">
            <h3><FaShieldAlt /> File Integrity</h3>
            <div className="data-list">
              {integrityData.length > 0 ? (
                integrityData.map((item, index) => (
                  <div key={index} className="data-item">
                    <strong>{item.filename}</strong> — {item.status}<br />
                    <small>{item.lastChecked}</small>
                  </div>
                ))
              ) : (
                <p className="empty-message">No integrity data available.</p>
              )}
            </div>
          </div>

          {/* Network Monitor */}
          <div className="dashboard-card">
            <h3><FaNetworkWired /> Network Monitor</h3>
            <div className="data-list">
              {networkData.length > 0 ? (
                networkData.map((item, index) => (
                  <div key={index} className="data-item">
                    IP: {item.ip} — Packets: {item.packets}<br />
                    <strong>{item.threat}</strong>
                  </div>
                ))
              ) : (
                <p className="empty-message">No network logs yet.</p>
              )}
            </div>
          </div>

          {/* Phishing Detection */}
          <div className="dashboard-card">
            <h3><FaBug /> Phishing Detection</h3>
            <div className="data-list">
              {phishingData.length > 0 ? (
                phishingData.map((item, index) => (
                  <div key={index} className="data-item">
                    <strong>{item.url}</strong> — {item.status}
                  </div>
                ))
              ) : (
                <p className="empty-message">No phishing data recorded.</p>
              )}
            </div>
          </div>

          {/* Encryption/Decryption Logs */}
          <div className="dashboard-card">
            <h3><FaLock /> Encryption Logs</h3>
            <div className="data-list">
              {encryptionLogs.length > 0 ? (
                encryptionLogs.map((item, index) => (
                  <div key={index} className="data-item">
                    <strong>{item.filename}</strong> — {item.action}<br />
                    <small>{item.time}</small>
                  </div>
                ))
              ) : (
                <p className="empty-message">No encryption data available.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
