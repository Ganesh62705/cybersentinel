import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ Updated handleSubmit with backend integration
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("✅ Registered successfully!");
        navigate("/login");
      } else {
        alert(`❌ ${data.detail || "Registration failed!"}`);
      }
    } catch (error) {
      console.error("Error:", error);
      alert("⚠️ Could not connect to backend!");
    }
  };

  return (
    <>
      <style>{`
        body {
          margin: 0;
          font-family: "Poppins", sans-serif;
          background: linear-gradient(135deg, #0f2027, #203a43, #2c5364);
          height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .auth-container {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100%;
          width: 100%;
        }
        .auth-card {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(12px);
          padding: 40px;
          border-radius: 20px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
          width: 350px;
          color: #fff;
          text-align: center;
          animation: fadeIn 0.8s ease-in-out;
        }
        .auth-title {
          margin-bottom: 25px;
          font-size: 24px;
          font-weight: 600;
          color: #00ffff;
        }
        input {
          width: 100%;
          padding: 12px;
          margin: 10px 0;
          border: none;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.2);
          color: #fff;
          outline: none;
          font-size: 14px;
          transition: 0.3s;
        }
        input::placeholder {
          color: #ccc;
        }
        input:focus {
          background: rgba(255, 255, 255, 0.3);
        }
        .auth-btn {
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
        .auth-btn:hover {
          transform: scale(1.05);
          background: linear-gradient(90deg, #0072ff, #00c6ff);
        }
        .auth-link {
          margin-top: 15px;
          font-size: 14px;
          color: #ddd;
        }
        .auth-link span {
          color: #00ffff;
          cursor: pointer;
          font-weight: 500;
        }
        .auth-link span:hover {
          text-decoration: underline;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="auth-container">
        <div className="auth-card">
          <h2 className="auth-title">Create Account</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={form.name}
              onChange={handleChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={form.email}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />
            <button type="submit" className="auth-btn">
              Register
            </button>
          </form>
          <p className="auth-link">
            Already have an account?{" "}
            <span onClick={() => navigate("/login")}>Login</span>
          </p>
        </div>
      </div>
    </>
  );
}
