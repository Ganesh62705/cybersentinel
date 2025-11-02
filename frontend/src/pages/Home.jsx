import React from "react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate("/dashboard");
  };

  return (
    <>
      <style>{`
        body {
          margin: 0;
          font-family: 'Poppins', sans-serif;
          background: radial-gradient(circle at center, #000814, #001d3d);
          overflow: hidden;
        }

        .home-container {
          position: relative;
          height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          text-align: center;
          color: #fff;
          overflow: hidden;
        }

        /* === Cyber grid background === */
        .cyber-grid {
          position: absolute;
          top: 0;
          left: 0;
          width: 200%;
          height: 200%;
          background-image: 
            linear-gradient(rgba(0,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,255,255,0.1) 1px, transparent 1px);
          background-size: 60px 60px;
          animation: moveGrid 15s linear infinite;
          z-index: 0;
          opacity: 0.3;
        }

        @keyframes moveGrid {
          from { transform: translate(0, 0); }
          to { transform: translate(-60px, -60px); }
        }

        /* === Home text styling === */
        .home-content {
          position: relative;
          z-index: 2;
          animation: fadeIn 2s ease-in-out;
        }

        .home-title {
          font-size: 3.5rem;
          letter-spacing: 3px;
          color: #00ffff;
          text-shadow: 0 0 15px #00ffff, 0 0 30px #00ffff;
          animation: glowPulse 2s infinite alternate;
        }

        .home-subtitle {
          font-size: 1.3rem;
          color: #d0d0d0;
          margin-top: 15px;
          text-shadow: 0 0 8px rgba(255,255,255,0.4);
          animation: fadeSlide 2s ease-in-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes glowPulse {
          from { text-shadow: 0 0 10px #00ffff, 0 0 20px #00ffff; }
          to { text-shadow: 0 0 30px #00ffff, 0 0 60px #00ffff; }
        }

        @keyframes fadeSlide {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* === Get Started Button === */
        .start-btn {
          margin-top: 40px;
          padding: 14px 36px;
          font-size: 1.1rem;
          color: #00ffff;
          background: transparent;
          border: 2px solid #00ffff;
          border-radius: 30px;
          cursor: pointer;
          letter-spacing: 1px;
          transition: all 0.3s ease;
          text-transform: uppercase;
          box-shadow: 0 0 10px rgba(0,255,255,0.4);
        }

        .start-btn:hover {
          background: #00ffff;
          color: #000;
          box-shadow: 0 0 20px #00ffff, 0 0 40px #00ffff;
          transform: scale(1.05);
        }

        /* === Glow overlay === */
        .home-container::after {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: radial-gradient(circle at center, rgba(0,255,255,0.1), transparent 70%);
          z-index: 1;
        }
      `}</style>

      <div className="home-container">
        <div className="cyber-grid"></div>

        <div className="home-content">
          <h1 className="home-title">CyberSentinel</h1>
          <p className="home-subtitle">
            Defend. Detect. Dominate — The Future of Cybersecurity.
          </p>
          <button className="start-btn" onClick={handleStart}>
            Get Started
          </button>
        </div>
      </div>
    </>
  );
}
