import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

const NetworkMonitoring = () => {
  const [ip, setIp] = useState("");
  const [port, setPort] = useState("");
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [data, setData] = useState([]);
  const [status, setStatus] = useState("Idle 💤");

  // === Backend Integration ===
  const fetchNetworkUsage = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/network/usage", {
        method: "GET",
      });
      const usage = await response.json();
      console.log("📡 Network Usage:", usage);
    } catch (error) {
      console.error("⚠️ Error fetching network usage:", error);
    }
  };

  const fetchNetworkConnections = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/network/connections", {
        method: "GET",
      });
      const connections = await response.json();
      console.log("🔗 Active Connections:", connections);
    } catch (error) {
      console.error("⚠️ Error fetching network connections:", error);
    }
  };

  // === Local Simulation + Periodic Backend Fetch ===
  useEffect(() => {
    let interval;
    if (isMonitoring) {
      interval = setInterval(() => {
        const latency = parseFloat((Math.random() * 100).toFixed(2));
        const packetLoss = Math.floor(Math.random() * 5);
        const connection = Math.random() > 0.1 ? "Online ✅" : "Offline ❌";
        const time = new Date().toLocaleTimeString();

        setData((prev) => [...prev.slice(-19), { time, latency, packetLoss }]);
        setStatus(connection);

        // Periodically call backend APIs
        fetchNetworkUsage();
        fetchNetworkConnections();
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isMonitoring]);

  // === Save logs locally ===
  const entry = {
    ip: "192.168.0.15",
    packets: 342,
    threat: "No Threat",
  };

  let logs = JSON.parse(localStorage.getItem("networkData")) || [];
  logs.push(entry);
  localStorage.setItem("networkData", JSON.stringify(logs));

  const startMonitoring = () => {
    if (!ip) return alert("⚠️ Please enter an IP address!");
    setIsMonitoring(true);
    setStatus("Connecting...");
    setData([]);
    setTimeout(() => setStatus("Monitoring... ✅"), 1000);
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    setStatus("Stopped ⛔");
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🌐 Advanced Network Monitoring Dashboard</h1>
      <p style={styles.subtitle}>Real-time latency and packet loss simulation</p>

      <div style={styles.inputContainer}>
        <input
          type="text"
          placeholder="Enter IP address (e.g. 192.168.0.1)"
          value={ip}
          onChange={(e) => setIp(e.target.value)}
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Enter Port (optional)"
          value={port}
          onChange={(e) => setPort(e.target.value)}
          style={styles.input}
        />
        {!isMonitoring ? (
          <button onClick={startMonitoring} style={styles.buttonStart}>
            ▶ Start Monitoring
          </button>
        ) : (
          <button onClick={stopMonitoring} style={styles.buttonStop}>
            ⏹ Stop
          </button>
        )}
      </div>

      <div style={styles.statusCard}>
        <h3>📡 Current Status</h3>
        <p>
          <strong>IP:</strong> {ip || "—"}
        </p>
        <p>
          <strong>Port:</strong> {port || "—"}
        </p>
        <p>
          <strong>Status:</strong>{" "}
          <span style={{ color: "#00e5ff" }}>{status}</span>
        </p>
        <p>
          <strong>Last Updated:</strong>{" "}
          {data.length ? data[data.length - 1].time : "—"}
        </p>
      </div>

      {isMonitoring && (
        <div style={styles.graphSection}>
          <h3 style={styles.graphTitle}>📊 Live Latency & Packet Loss</h3>
          <ResponsiveContainer width="90%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="time" stroke="#aaa" />
              <YAxis stroke="#aaa" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111",
                  border: "1px solid #00e5ff",
                }}
              />
              <Line
                type="monotone"
                dataKey="latency"
                stroke="#00e5ff"
                strokeWidth={2}
                dot={false}
                name="Latency (ms)"
              />
              <Line
                type="monotone"
                dataKey="packetLoss"
                stroke="#ff1744"
                strokeWidth={2}
                dot={false}
                name="Packet Loss (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

// === Styles ===
const styles = {
  container: {
    minHeight: "100vh",
    background: "radial-gradient(circle at center, #020617, #0a0a0a, #000)",
    color: "white",
    fontFamily: "'Poppins', sans-serif",
    textAlign: "center",
    padding: "60px 20px",
  },
  title: {
    fontSize: "2.5rem",
    color: "#00e5ff",
    textShadow: "0 0 15px #00e5ff",
    marginBottom: "10px",
  },
  subtitle: {
    color: "#aaa",
    marginBottom: "30px",
  },
  inputContainer: {
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: "10px",
    marginBottom: "30px",
  },
  input: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #00e5ff",
    background: "rgba(255,255,255,0.05)",
    color: "#00e5ff",
    width: "250px",
  },
  buttonStart: {
    background: "#00e5ff",
    border: "none",
    color: "#000",
    padding: "10px 20px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
    boxShadow: "0 0 15px #00e5ff",
  },
  buttonStop: {
    background: "#ff1744",
    border: "none",
    color: "#fff",
    padding: "10px 20px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
    boxShadow: "0 0 15px #ff1744",
  },
  statusCard: {
    background: "rgba(255,255,255,0.05)",
    padding: "20px",
    margin: "20px auto",
    width: "70%",
    borderRadius: "12px",
    boxShadow: "0 0 20px rgba(0,229,255,0.3)",
  },
  graphSection: {
    marginTop: "40px",
    background: "rgba(255,255,255,0.05)",
    padding: "30px",
    borderRadius: "15px",
    boxShadow: "0 0 25px rgba(0,229,255,0.2)",
  },
  graphTitle: {
    color: "#00e5ff",
    marginBottom: "20px",
  },
};

export default NetworkMonitoring;
