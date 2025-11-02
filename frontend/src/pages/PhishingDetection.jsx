import React, { useState, useEffect } from "react";

const SmartURLAnalyzer = () => {
  const [inputUrl, setInputUrl] = useState("");
  const [normalizedUrl, setNormalizedUrl] = useState("");
  const [result, setResult] = useState("");
  const [status, setStatus] = useState("neutral");
  const [history, setHistory] = useState([]);

  // === Normalize any text into a valid URL ===
  const normalizeURL = (raw) => {
    let trimmed = raw.trim();
    if (!/^https?:\/\//i.test(trimmed) && /^[\w.-]+\.[a-z]{2,}/i.test(trimmed)) {
      trimmed = "https://" + trimmed;
    }
    try {
      const urlObj = new URL(trimmed);
      return urlObj.origin + urlObj.pathname;
    } catch {
      return "";
    }
  };

  // === Analyze URL locally and also send to backend ===
  const analyzeURL = async (url) => {
    if (!url) {
      setResult("⚠️ Invalid or incomplete URL.");
      setStatus("invalid");
      return "⚠️ Invalid or incomplete URL.";
    }

    // Local phishing pattern detection
    const suspiciousWords = [
      "login", "secure", "verify", "account", "bank", "paypal",
      "signin", "confirm", "gift", "bonus", "update",
      "click", "free", "password", "security"
    ];

    const resultEntry = {
      url,
      status: "Analyzing...",
    };

    let reports = JSON.parse(localStorage.getItem("phishingData")) || [];
    reports.push(resultEntry);
    localStorage.setItem("phishingData", JSON.stringify(reports));

    const hasIP = /\b\d{1,3}(\.\d{1,3}){3}\b/.test(url);
    const hasAtSymbol = url.includes("@");
    const tooManyDashes = (url.match(/-/g) || []).length > 3;
    const notHTTPS = !/^https:\/\//i.test(url);
    const hasSuspiciousWord = suspiciousWords.some((w) =>
      url.toLowerCase().includes(w)
    );

    let score = 0;
    if (hasIP) score += 3;
    if (hasAtSymbol) score += 2;
    if (hasSuspiciousWord) score += 3;
    if (tooManyDashes) score += 1;
    if (notHTTPS) score += 1;

    let msg = "";
    if (score >= 5) {
      msg = "🚨 High Risk — Possible phishing or fake website!";
      setStatus("danger");
    } else if (score >= 2) {
      msg = "⚠️ Moderate Risk — Be cautious before opening.";
      setStatus("warning");
    } else {
      msg = "✅ Safe — No suspicious patterns found.";
      setStatus("safe");
    }

    setResult(msg);

    // ✅ Send URL to backend for further analysis
    try {
      const response = await fetch("http://127.0.0.1:8000/phishing/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const backendData = await response.json();
      console.log("Backend phishing response:", backendData);
    } catch (error) {
      console.error("Error contacting backend:", error);
    }

    return msg;
  };

  // === Real-time auto-analysis ===
  useEffect(() => {
    if (!inputUrl.trim()) {
      setNormalizedUrl("");
      setResult("");
      setStatus("neutral");
      return;
    }

    const formatted = normalizeURL(inputUrl);
    setNormalizedUrl(formatted);
    analyzeURL(formatted);
  }, [inputUrl]);

  // === Add to history when user presses Enter ===
  const handleKeyPress = (e) => {
    if (e.key === "Enter" && inputUrl.trim()) {
      const formatted = normalizeURL(inputUrl);
      analyzeURL(formatted).then((res) => {
        setHistory([{ input: inputUrl, normalized: formatted, result: res }, ...history]);
        setInputUrl("");
      });
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.heading}>🧠 Real-Time URL Analyzer</h1>
        <p style={styles.desc}>Type any URL and press Enter to analyze.</p>

        <input
          type="text"
          placeholder="Enter or paste any URL (e.g. paypal-login.com)"
          value={inputUrl}
          onChange={(e) => setInputUrl(e.target.value)}
          onKeyDown={handleKeyPress}
          style={{
            ...styles.input,
            borderColor:
              status === "danger"
                ? "#ff1744"
                : status === "warning"
                ? "#ffb300"
                : status === "safe"
                ? "#00e676"
                : "#999",
          }}
        />

        {normalizedUrl && (
          <div style={styles.liveBox}>
            <p>
              <strong>Input:</strong> {inputUrl}
            </p>
            <p>
              <strong>Normalized:</strong> {normalizedUrl}
            </p>
            <p>
              <strong>Result:</strong>{" "}
              <span
                style={{
                  color:
                    status === "danger"
                      ? "#ff1744"
                      : status === "warning"
                      ? "#ffb300"
                      : "#00e676",
                }}
              >
                {result}
              </span>
            </p>
          </div>
        )}

        {history.length > 0 && (
          <table style={styles.table}>
            <thead>
              <tr>
                <th>Input</th>
                <th>Normalized</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h, i) => (
                <tr key={i}>
                  <td>{h.input}</td>
                  <td>{h.normalized}</td>
                  <td>{h.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// === Styles ===
const styles = {
  container: {
    background: "linear-gradient(135deg, #000000, #0a192f)",
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    paddingTop: "40px",
    color: "#fff",
    fontFamily: "Poppins, sans-serif",
  },
  card: {
    background: "rgba(255,255,255,0.05)",
    padding: "30px",
    borderRadius: "15px",
    boxShadow: "0 0 25px rgba(0,229,255,0.25)",
    width: "90%",
    maxWidth: "800px",
    textAlign: "center",
    backdropFilter: "blur(8px)",
  },
  heading: {
    color: "#00e5ff",
    marginBottom: "10px",
  },
  desc: {
    color: "#ccc",
    marginBottom: "25px",
  },
  input: {
    width: "100%",
    padding: "15px",
    borderRadius: "10px",
    border: "2px solid #666",
    background: "rgba(255,255,255,0.1)",
    color: "#00e5ff",
    fontSize: "1rem",
    outline: "none",
    marginBottom: "20px",
  },
  liveBox: {
    textAlign: "left",
    background: "rgba(255,255,255,0.08)",
    padding: "15px",
    borderRadius: "10px",
    marginBottom: "25px",
    fontSize: "0.95rem",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "15px",
    fontSize: "0.95rem",
  },
};

export default SmartURLAnalyzer;
