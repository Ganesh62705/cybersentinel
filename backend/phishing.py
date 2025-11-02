from fastapi import APIRouter, HTTPException, Request
from pymongo import MongoClient
import re

router = APIRouter(prefix="/phishing", tags=["Phishing Detection"])

# ==================== MongoDB Connection ====================
client = MongoClient("mongodb://localhost:27017/")  # ✅ Local MongoDB
db = client["cybersentinel_db"]                     # Database name
phishing_col = db["phishing_reports"]               # Collection name

# ==================== Helper Function ====================
def analyze_url(url: str):
    """Simple phishing detection logic"""
    suspicious_keywords = [
        "login", "secure", "verify", "account", "bank", "paypal",
        "signin", "confirm", "gift", "bonus", "update", "click",
        "free", "password", "security"
    ]

    has_ip = re.search(r"\b\d{1,3}(\.\d{1,3}){3}\b", url)
    has_at = "@" in url
    too_many_dashes = url.count("-") > 3
    not_https = not url.lower().startswith("https://")
    has_suspicious = any(word in url.lower() for word in suspicious_keywords)

    score = 0
    if has_ip: score += 3
    if has_at: score += 2
    if has_suspicious: score += 3
    if too_many_dashes: score += 1
    if not_https: score += 1

    if score >= 5:
        return {"status": "danger", "message": "🚨 High Risk — Possible phishing or fake website!"}
    elif score >= 2:
        return {"status": "warning", "message": "⚠️ Moderate Risk — Be cautious before opening."}
    else:
        return {"status": "safe", "message": "✅ Safe — No suspicious patterns found."}


# ==================== API Endpoint ====================
@router.post("/detect")
async def detect_phishing(request: Request):
    """Receives a URL, analyzes it, and stores the result in MongoDB"""
    try:
        data = await request.json()
        url = data.get("url")

        if not url:
            raise HTTPException(status_code=400, detail="URL is required")

        analysis = analyze_url(url)

        record = {
            "url": url,
            "status": analysis["status"],
            "message": analysis["message"]
        }

        phishing_col.insert_one(record)  # ✅ Save result in MongoDB
        return {"url": url, **analysis}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Server Error: {str(e)}")
