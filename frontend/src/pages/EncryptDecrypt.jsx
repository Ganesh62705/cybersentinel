import React, { useState } from "react";

const SmartFileLocker = () => {
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState("encrypt");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // XOR encryption/decryption function
  const xorProcess = (data, password) => {
    const result = new Uint8Array(data.length);
    for (let i = 0; i < data.length; i++) {
      result[i] = data[i] ^ password.charCodeAt(i % password.length);
    }
    return result;
  };

  // === Encrypt ===
  const handleEncrypt = async () => {
    if (!file || !password) {
      setMessage("⚠️ Please select a file and enter a password.");
      return;
    }
    setLoading(true);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const data = new Uint8Array(e.target.result);

      const metadata = JSON.stringify({
        name: file.name,
        type: file.type,
      });
      const metaBytes = new TextEncoder().encode(metadata);
      const combined = new Uint8Array(4 + metaBytes.length + data.length);
      const metaLength = metaBytes.length;
      combined.set(
        [
          (metaLength >> 24) & 255,
          (metaLength >> 16) & 255,
          (metaLength >> 8) & 255,
          metaLength & 255,
        ],
        0
      );
      combined.set(metaBytes, 4);
      combined.set(data, 4 + metaBytes.length);

      const encryptedData = xorProcess(combined, password);
      const blob = new Blob([encryptedData], {
        type: "application/octet-stream",
      });

      // Save encrypted file
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${file.name}.cyberlock`;
      link.click();

      // Send log to backend
      try {
        await fetch("http://127.0.0.1:8000/encrypt/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: file.name, action: "encrypt" }),
        });
      } catch (err) {
        console.error("⚠️ Backend logging failed:", err);
      }

      setMessage("✅ File encrypted and saved as .cyberlock");
      setFile(null);
      setPassword("");
      setLoading(false);
    };

    reader.readAsArrayBuffer(file);
  };

  // === Decrypt ===
  const handleDecrypt = async () => {
    if (!file || !password) {
      setMessage("⚠️ Please select a file and enter a password.");
      return;
    }

    setLoading(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const encryptedData = new Uint8Array(e.target.result);
        const decrypted = xorProcess(encryptedData, password);

        const metaLength =
          (decrypted[0] << 24) |
          (decrypted[1] << 16) |
          (decrypted[2] << 8) |
          decrypted[3];
        const metaBytes = decrypted.slice(4, 4 + metaLength);
        const metadata = JSON.parse(new TextDecoder().decode(metaBytes));

        const fileData = decrypted.slice(4 + metaLength);
        const blob = new Blob([fileData], {
          type: metadata.type || "application/octet-stream",
        });

        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = metadata.name || "decrypted_file";
        link.click();

        // Log to backend
        try {
          await fetch("http://127.0.0.1:8000/encrypt/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ filename: metadata.name, action: "decrypt" }),
          });
        } catch (err) {
          console.error("⚠️ Backend logging failed:", err);
        }

        setMessage(`✅ File "${metadata.name}" successfully unlocked!`);
      } catch (err) {
        console.error(err);
        setMessage("❌ Failed to decrypt file. Wrong password or corrupted file.");
      } finally {
        setLoading(false);
        setPassword("");
        setFile(null);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  return (
    <div style={styles.wrapper}>
      <h1 style={styles.heading}>🛡️ CyberSentinel Smart File Locker</h1>

      <div style={styles.modeSwitch}>
        <button
          style={{
            ...styles.button,
            background: mode === "encrypt" ? "#00e5ff" : "#222",
          }}
          onClick={() => {
            setMode("encrypt");
            setMessage("");
          }}
        >
          🔒 Encrypt File
        </button>
        <button
          style={{
            ...styles.button,
            background: mode === "decrypt" ? "#00e676" : "#222",
          }}
          onClick={() => {
            setMode("decrypt");
            setMessage("");
          }}
        >
          🔓 Unlock File
        </button>
      </div>

      <div style={styles.card}>
        <input
          type="file"
          key={file ? file.name : "file-input"}
          onChange={(e) => setFile(e.target.files[0])}
          style={styles.input}
        />

        <div style={{ position: "relative", width: "100%" }}>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.passwordInput}
          />
          <span
            onClick={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
          >
            {showPassword ? "🙈" : "👁️"}
          </span>
        </div>

        <button
          onClick={mode === "encrypt" ? handleEncrypt : handleDecrypt}
          style={styles.actionButton}
          disabled={loading}
        >
          {loading
            ? "⏳ Processing..."
            : mode === "encrypt"
            ? "🔐 Lock & Save"
            : "🔓 Unlock File"}
        </button>

        {message && <p style={styles.message}>{message}</p>}
      </div>
    </div>
  );
};

// === Styles ===
const styles = {
  wrapper: {
    textAlign: "center",
    minHeight: "100vh",
    background:
      "linear-gradient(135deg, #0f2027, #203a43, #2c5364) no-repeat center center/cover",
    paddingTop: "80px",
    color: "#fff",
    fontFamily: "'Poppins', sans-serif",
  },
  heading: {
    fontSize: "2rem",
    textShadow: "0 0 20px #00e5ff",
    marginBottom: "40px",
  },
  card: {
    background: "rgba(255,255,255,0.08)",
    borderRadius: "20px",
    padding: "30px",
    width: "400px",
    margin: "0 auto",
    boxShadow: "0 0 25px rgba(0,229,255,0.2)",
    backdropFilter: "blur(10px)",
  },
  modeSwitch: {
    marginBottom: "30px",
  },
  button: {
    padding: "10px 20px",
    borderRadius: "10px",
    border: "none",
    cursor: "pointer",
    color: "white",
    fontWeight: "bold",
    margin: "5px",
    transition: "0.3s",
  },
  input: {
    width: "100%",
    margin: "10px 0",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #00e5ff",
    background: "rgba(0,0,0,0.6)",
    color: "#00e5ff",
    fontWeight: "600",
    letterSpacing: "1px",
    caretColor: "#00e5ff",
    outline: "none",
  },
  passwordInput: {
    width: "100%",
    margin: "10px 0",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #00e5ff",
    background: "rgba(0,0,0,0.6)",
    color: "#00e5ff",
    fontWeight: "600",
    letterSpacing: "1px",
    caretColor: "#00e5ff",
    outline: "none",
  },
  eyeIcon: {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    cursor: "pointer",
    color: "#00e5ff",
    fontSize: "18px",
    userSelect: "none",
  },
  actionButton: {
    background: "#00e5ff",
    color: "black",
    padding: "12px 25px",
    borderRadius: "10px",
    border: "none",
    cursor: "pointer",
    fontWeight: "bold",
    marginTop: "10px",
    width: "100%",
    transition: "0.3s",
  },
  message: {
    marginTop: "20px",
    fontWeight: "bold",
    color: "#00e5ff",
  },
};

export default SmartFileLocker;
