from fastapi import APIRouter
from database import encrypt_logs
from schemas import EncryptDecryptData
from datetime import datetime

router = APIRouter(prefix="/encrypt", tags=["Encrypt/Decrypt"])

@router.post("/")
def add_log(data: EncryptDecryptData):
    encrypt_logs.insert_one({
        "filename": data.filename,
        "action": data.action,
        "timestamp": datetime.utcnow()
    })
    return {"message": "✅ Log saved successfully"}

@router.get("/")
def get_logs():
    return list(encrypt_logs.find({}, {"_id": 0}))
