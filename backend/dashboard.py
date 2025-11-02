from fastapi import APIRouter
from database import encrypt_logs, integrity_logs, network_logs, phishing_logs

# 🚀 Dashboard Router for CyberSentinel
router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)

@router.get("/")
def get_dashboard_data():
    """
    📊 Fetch all cybersecurity module logs from MongoDB.
    Includes encryption, integrity, network, and phishing data.
    """
    
    # === Retrieve all log collections ===
    encrypt_data = list(encrypt_logs.find({}, {"_id": 0}))
    integrity_data = list(integrity_logs.find({}, {"_id": 0}))
    network_data = list(network_logs.find({}, {"_id": 0}))
    phishing_data = list(phishing_logs.find({}, {"_id": 0}))

    # === Combine all data in a clean structured format ===
    return {
        "status": "✅ Dashboard data fetched successfully!",
        "total_modules": 4,
        "overview": {
            "encryption_logs_count": len(encrypt_data),
            "integrity_logs_count": len(integrity_data),
            "network_logs_count": len(network_data),
            "phishing_logs_count": len(phishing_data),
        },
        "data": {
            "encrypt_logs": encrypt_data,
            "integrity_logs": integrity_data,
            "network_logs": network_data,
            "phishing_logs": phishing_data,
        },
        "message": "🧠 CyberSentinel — Secure, Detect, Defend",
        "tips": [
            "💡 Regularly review encryption logs for anomalies.",
            "⚙️ Monitor network logs for suspicious activity.",
            "🕵️‍♂️ Check phishing detections frequently.",
            "🔐 Maintain data integrity and backup policies."
        ]
    }
