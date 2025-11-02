import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Logging in:", form);

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
        }),
      });

      if (!response.ok) {
        throw new Error("Login failed");
      }

      const data = await response.json();
      console.log("Login success:", data);

      alert("Login successful!");
      navigate("/home"); // redirect to home
    } catch (error) {
      console.error("Error during login:", error);
      alert("Invalid email or password. Please try again.");
    }
  };

  return (
    <>
      <style>{`
        body {
          margin: 0;
          font-family: "Poppins", sans-serif;
          background: linear-gradient(135deg, #141e30, #243b55);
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
          color: #00c3ff;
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
          color: #00c3ff;
          cursor: pointer;
          font-weight: 500;
        }
        .auth-link span:hover {
          text-decoration: underline;
        }
        .forgot-password {
          margin-top: 10px;
          font-size: 13px;
          color: #00c3ff;
          cursor: pointer;
          transition: 0.3s;
          display: inline-block;
        }
        .forgot-password:hover {
          color: #00ffff;
          text-shadow: 0 0 8px #00ffff;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="auth-container">
        <div className="auth-card">
          <h2 className="auth-title">Welcome Back</h2>
          <form onSubmit={handleSubmit}>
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
            <span
              className="forgot-password"
              onClick={() => navigate("/forgot-password")}
            >
              Forgot Password?
            </span>
            <button type="submit" className="auth-btn">
              Login
            </button>
          </form>
          <p className="auth-link">
            Don’t have an account?{" "}
            <span onClick={() => navigate("/register")}>Register</span>
          </p>
        </div>
      </div>
    </>
  );
}
