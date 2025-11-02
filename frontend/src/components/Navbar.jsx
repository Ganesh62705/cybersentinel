import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      localStorage.removeItem("user");
      navigate("/register"); // ✅ Redirect to register page after logout
    }
  };

  return (
    <nav className="navbar">
      <h2 className="logo" onClick={() => navigate("/home")}>
        CyberSentinel
      </h2>

      <div className="nav-right">
        <ul className="nav-links">
          <li><Link to="/home">Home</Link></li>
          <li><Link to="/encrypt">Encrypt/Decrypt</Link></li>
          <li><Link to="/integrity">File Integrity</Link></li>
          <li><Link to="/network">Network Monitor</Link></li>
          <li><Link to="/phishing">Phishing Detection</Link></li>
        </ul>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
