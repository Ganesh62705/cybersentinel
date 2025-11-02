from fastapi import APIRouter, HTTPException, Depends, Request
from fastapi.responses import JSONResponse
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr
from twilio.rest import Client
from typing import Optional, Dict
import random
from config.database import db
from config.settings import Settings, get_settings
from models.schemas import UserModel
from hashing import hash_password, verify_password

# Password handling
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

# Models
class UserModel(BaseModel):
    email: EmailStr
    password: str
    phone: Optional[str] = None

class LoginModel(BaseModel):
    email: EmailStr
    password: str

# Twilio setup
async def get_twilio_client(settings: Settings = Depends(get_settings)):
    return Client(settings.TWILIO_SID, settings.TWILIO_AUTH_TOKEN)

# Router setup
router = APIRouter(prefix="/auth", tags=["authentication"])

# ==================== USER REGISTER / LOGIN ====================

@router.post("/register")
async def register_user(user: UserModel):
    """Register a new user"""
    if await db.users.find_one({"email": user.email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_dict = user.dict(exclude={"id"})
    user_dict["password"] = hash_password(user_dict["password"])
    
    try:
        result = await db.users.insert_one(user_dict)
        return {"id": str(result.inserted_id)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/login")
async def login_user(user: LoginModel):
    """Login"""
    db_user = await db.users.find_one({"email": user.email})
    if not db_user or not verify_password(user.password, db_user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"message": "✅ Login successful", "email": db_user["email"]}

# ==================== OTP PASSWORD RESET ====================

otp_storage = {}

# 🔐 Twilio credentials (replace with your real Twilio account)
TWILIO_SID = "YOUR_TWILIO_ACCOUNT_SID"
TWILIO_AUTH = "YOUR_TWILIO_AUTH_TOKEN"
TWILIO_PHONE = "+1XXXXXXXXXX"  # Your Twilio number

client = Client(TWILIO_SID, TWILIO_AUTH)


@router.post("/forgot-password")
async def send_otp(request: Request, settings: Settings = Depends(get_settings)):
    """Step 1: Send OTP via SMS"""
    data = await request.json()
    phone = data.get("phone")
    if not phone:
        raise HTTPException(status_code=400, detail="Phone number required")

    # Generate random 6-digit OTP
    otp = str(random.randint(100000, 999999))
    otp_storage[phone] = otp

    try:
        twilio_client.messages.create(
            body=f"🔐 Your CyberSentinel OTP is: {otp}",
            from_=settings.TWILIO_PHONE,
            to=phone
        )
        print(f"✅ OTP {otp} sent to {phone}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Twilio error: {str(e)}")

    return {"message": f"OTP sent successfully to {phone}"}


@router.post("/verify-otp")
async def verify_otp(request: Request):
    """Step 2: Verify OTP"""
    data = await request.json()
    phone = data.get("phone")
    otp = data.get("otp")

    if not phone or not otp:
        raise HTTPException(status_code=400, detail="Phone and OTP required")

    if otp_storage.get(phone) == otp:
        return {"message": "✅ OTP verified successfully"}
    else:
        raise HTTPException(status_code=400, detail="❌ Invalid OTP")


@router.post("/reset-password")
async def reset_password(request: Request):
    """Step 3: Reset password"""
    data = await request.json()
    phone = data.get("phone")
    new_password = data.get("new_password")

    if not phone or not new_password:
        raise HTTPException(status_code=400, detail="Phone and new password required")

    user = await db.users.find_one({"phone": phone})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    await db.users.update_one({"phone": phone}, {"$set": {"password": hash_password(new_password)}})
    otp_storage.pop(phone, None)

    return {"message": "🔐 Password reset successful"}
