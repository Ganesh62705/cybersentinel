import React, { useState, useRef } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function FileIntegrity() {
  const [file, setFile] = useState(null);
  const [knownHash, setKnownHash] = useState("");
  const [currentHash, setCurrentHash] = useState("");
  const [status, setStatus] = useState("⏸ Idle");
  const [log, setLog] = useState([]);
  const [monitoring, setMonitoring] = useState(false);
  const [hashHistory, setHashHistory] = useState([]);
  const [timeLabels, setTimeLabels] = useState([]);
  const intervalRef = useRef(null);

  // === Calculate File Hash ===
  const calculateHash = async (file) => {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  // === Handle File Upload ===
  const handleFileUpload = async (e) => {
    const uploadedFile = e.target.files[0];
    setFile(uploadedFile);
    setLog([]);
    setStatus("✅ File Loaded");

    if (uploadedFile) {
      const hash = await calculateHash(uploadedFile);
      setCurrentHash(hash);

      try {
        // ✅ Send request to backend
        const response = await fetch("http://127.0.0.1:8000/integrity/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: uploadedFile.name, filehash: hash }),
        });

        const data = await response.json();
        console.log("Backend response:", data);

        if (response.ok) {
          setStatus(`✅ ${data.status}`);
          setLog((prev) => [...prev, `Server: ${data.message}`]);
        } else {
          setStatus("⚠️ Backend Error");
          setLog((prev) => [...prev, `Error: ${data.detail || data.message}`]);
        }
      } catch (err) {
        console.error("Error contacting backend:", err);
        setLog((prev) => [...prev, "❌ Server not reachable"]);
      }
    }
  };

  // === Monitoring ===
  const startMonitoring = () => {
    if (!file) return alert("Please upload a file first!");
    setMonitoring(true);
    setStatus("🔍 Monitoring...");
    intervalRef.current = setInterval(async () => {
      const newHash = await calculateHash(file);
      const timestamp = new Date().toLocaleTimeString();

      setCurrentHash(newHash);
      setTimeLabels((prev) => [...prev.slice(-19), timestamp]);
      setHashHistory((prev) => [...prev.slice(-19), newHash === knownHash ? 1 : 0]);

      if (knownHash && newHash !== knownHash) {
        setStatus("⚠️ Integrity Breach!");
        setLog((prev) => [...prev, `[${timestamp}] ❌ File hash changed!`]);
      } else {
        setStatus("✅ Verified");
        setLog((prev) => [...prev, `[${timestamp}] ✅ File integrity OK`]);
      }
    }, 4000);
  };

  const stopMonitoring = () => {
    clearInterval(intervalRef.current);
    setMonitoring(false);
    setStatus("⏸ Stopped");
  };

  const data = {
    labels: timeLabels,
    datasets: [
      {
        label: "Integrity (1=OK, 0=Changed)",
        data: hashHistory,
        borderColor: "#00e5ff",
        backgroundColor: "rgba(0,229,255,0.2)",
        fill: true,
        tension: 0.3,
      },
    ],
  };

  const options = {
    scales: {
      y: { min: 0, max: 1, ticks: { stepSize: 1, color: "#00e5ff" } },
      x: { ticks: { color: "#00e5ff" } },
    },
    plugins: { legend: { labels: { color: "#00e5ff" } } },
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🧠 Real-Time File Integrity Checker</h1>
      <p style={styles.subtitle}>Continuously monitor file hash changes using SHA-256</p>

      <div style={styles.card}>
        <input type="file" onChange={handleFileUpload} style={styles.input} />

        {file && (
          <>
            <p><strong>📁 File:</strong> {file.name}</p>
            <p><strong>📦 Size:</strong> {(file.size / 1024).toFixed(2)} KB</p>
          </>
        )}

        {currentHash && (
          <>
            <p><strong>Current SHA-256 Hash:</strong></p>
            <textarea readOnly value={currentHash} style={styles.textarea} />
          </>
        )}

        <input
          type="text"
          placeholder="Enter known SHA-256 hash"
          value={knownHash}
          onChange={(e) => setKnownHash(e.target.value)}
          style={styles.inputHash}
        />

        <div style={styles.btnGroup}>
          {!monitoring ? (
            <button style={styles.startBtn} onClick={startMonitoring}>
              ▶ Start Monitoring
            </button>
          ) : (
            <button style={styles.stopBtn} onClick={stopMonitoring}>
              ⏹ Stop Monitoring
            </button>
          )}
        </div>

        <h3 style={styles.status}>{status}</h3>

        <div style={styles.chartBox}>
          <Line data={data} options={options} />
        </div>

        <div style={styles.logBox}>
          <h4>🧾 Activity Log</h4>
          <div style={styles.logContainer}>
            {log.length > 0 ? (
              log.slice(-8).map((entry, i) => (
                <p key={i} style={{ color: entry.includes("❌") ? "#ff5252" : "#00e676" }}>
                  {entry}
                </p>
              ))
            ) : (
              <p style={{ color: "#999" }}>No activity yet...</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    textAlign: "center",
    color: "white",
    minHeight: "100vh",
    padding: "100px 20px",
    background: "radial-gradient(circle, #0a0a0a, #121826, #000)",
    fontFamily: "'Poppins', sans-serif",
  },
  title: { fontSize: "2.5rem", color: "#00e5ff", textShadow: "0 0 15px #00e5ff" },
  subtitle: { color: "#bbb", marginBottom: "30px" },
  card: {
    background: "rgba(255,255,255,0.05)",
    borderRadius: "15px",
    padding: "40px",
    width: "80%",
    margin: "0 auto",
    boxShadow: "0 0 25px rgba(0,229,255,0.2)",
  },
  input: { margin: "10px 0", color: "white" },
  inputHash: {
    width: "100%",
    padding: "10px",
    borderRadius: "8px",
    background: "rgba(255,255,255,0.1)",
    border: "1px solid #00e5ff",
    color: "#00e5ff",
    marginTop: "10px",
  },
  textarea: {
    width: "100%",
    height: "80px",
    borderRadius: "8px",
    padding: "10px",
    background: "rgba(255,255,255,0.1)",
    color: "#00e5ff",
    border: "1px solid #00e5ff",
    fontFamily: "monospace",
  },
  btnGroup: { marginTop: "20px" },
  startBtn: {
    background: "#00e5ff",
    color: "#000",
    border: "none",
    borderRadius: "10px",
    padding: "10px 20px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  stopBtn: {
    background: "#ff1744",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    padding: "10px 20px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  status: {
    marginTop: "20px",
    fontWeight: "bold",
    color: "#00e5ff",
    textShadow: "0 0 10px #00e5ff",
  },
  chartBox: {
    marginTop: "40px",
    background: "rgba(0,0,0,0.2)",
    borderRadius: "12px",
    padding: "20px",
  },
  logBox: {
    marginTop: "30px",
    textAlign: "left",
    background: "rgba(0,0,0,0.3)",
    borderRadius: "10px",
    padding: "15px",
  },
  logContainer: {
    maxHeight: "150px",
    overflowY: "auto",
    fontSize: "0.9rem",
  },
};
