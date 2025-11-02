import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();

  // === Step 1: Send OTP ===
  const sendOtp = async () => {
    if (!email || !phone) {
      alert("⚠️ Please enter both email and phone number!");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone }),
      });

      const data = await response.json();
      if (response.ok) {
        alert("✅ OTP sent successfully to your registered phone number!");
        setStep(2);
      } else {
        alert(data.detail || "❌ Failed to send OTP.");
      }
    } catch (error) {
      console.error(error);
      alert("⚠️ Server error. Try again later.");
    }
  };

  // === Step 2: Verify OTP ===
  const verifyOtp = async () => {
    if (!otp) {
      alert("⚠️ Please enter the OTP!");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone, otp }),
      });

      const data = await response.json();
      if (response.ok) {
        alert("✅ OTP verified successfully!");
        setStep(3);
      } else {
        alert(data.detail || "❌ Invalid OTP. Try again.");
      }
    } catch (error) {
      console.error(error);
      alert("⚠️ Server error. Try again later.");
    }
  };

  // === Step 3: Reset Password ===
  const resetPassword = async () => {
    if (newPassword.length < 8) {
      alert("⚠️ Password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      alert("⚠️ Passwords do not match!");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          phone,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        alert("✅ Password reset successfully!");
        navigate("/login");
      } else {
        alert(data.detail || "❌ Failed to reset password.");
      }
    } catch (error) {
      console.error(error);
      alert("⚠️ Server error. Try again later.");
    }
  };

  return (
    <>
      <style>{`
        body {
          margin: 0;
          font-family: 'Poppins', sans-serif;
          background: linear-gradient(135deg, #0f2027, #203a43, #2c5364);
          height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .auth-card {
          background: rgba(255,255,255,0.1);
          backdrop-filter: blur(12px);
          padding: 40px;
          border-radius: 20px;
          color: white;
          width: 380px;
          text-align: center;
          box-shadow: 0 0 25px rgba(0, 229, 255, 0.3);
          animation: fadeIn 0.6s ease-in-out;
        }
        input {
          width: 100%;
          padding: 12px;
          margin: 10px 0;
          border: none;
          border-radius: 10px;
          background: rgba(255,255,255,0.2);
          color: #fff;
          font-size: 14px;
          outline: none;
        }
        input::placeholder {
          color: #ccc;
        }
        button {
          width: 100%;
          padding: 12px;
          border: none;
          border-radius: 10px;
          background: linear-gradient(90deg, #00c6ff, #0072ff);
          color: #fff;
          font-weight: 600;
          cursor: pointer;
          margin-top: 10px;
          transition: 0.3s;
        }
        button:hover {
          transform: scale(1.05);
        }
        .back-link {
          color: #00e5ff;
          margin-top: 15px;
          cursor: pointer;
          font-size: 14px;
        }
      `}</style>

      <div className="auth-card">
        {step === 1 && (
          <>
            <h2>🔐 Forgot Password</h2>
            <p>Enter your registered email and phone to receive OTP</p>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="text"
              placeholder="Enter phone number (+91...)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <button onClick={sendOtp}>Send OTP</button>
          </>
        )}

        {step === 2 && (
          <>
            <h2>📱 Verify OTP</h2>
            <p>Enter the OTP sent to your phone</p>
            <input
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <button onClick={verifyOtp}>Verify OTP</button>
          </>
        )}

        {step === 3 && (
          <>
            <h2>🔑 Reset Password</h2>
            <input
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button onClick={resetPassword}>Change Password</button>
          </>
        )}

        <div className="back-link" onClick={() => navigate("/login")}>
          ← Back to Login
        </div>
      </div>
    </>
  );
}
