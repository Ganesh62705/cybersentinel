from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr, validator
from twilio.rest import Client as TwilioClient
from config.settings import Settings, get_settings
from config.database import db
from hashing import hash_password
import random
import logging
import time

logger = logging.getLogger(__name__)

# === Models ===
class ForgotPasswordRequest(BaseModel):
    email: EmailStr
    phone: str

class VerifyOtpRequest(BaseModel):
    email: EmailStr
    phone: str
    otp: str

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    phone: str
    new_password: str
    confirm_password: str

    @validator('confirm_password')
    def passwords_match(cls, v, values):
        if 'new_password' in values and v != values['new_password']:
            raise ValueError('Passwords do not match')
        return v

    @validator('new_password')
    def password_strength(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters')
        if not any(c.isupper() for c in v):
            raise ValueError('Password must contain uppercase letter')
        if not any(c.islower() for c in v):
            raise ValueError('Password must contain lowercase letter')
        if not any(c.isdigit() for c in v):
            raise ValueError('Password must contain number')
        return v

# === Configuration ===
router = APIRouter(prefix="/auth", tags=["Authentication"])

# Initialize Twilio client per request instead
async def get_twilio_client(settings: Settings = Depends(get_settings)) -> TwilioClient:
    if not all([settings.TWILIO_SID, settings.TWILIO_AUTH_TOKEN, settings.TWILIO_PHONE]):
        logger.error("Incomplete Twilio configuration")
        raise HTTPException(status_code=500, detail="Twilio configuration missing")
    return TwilioClient(settings.TWILIO_SID, settings.TWILIO_AUTH_TOKEN)

otp_store = {}  # In-memory OTP storage, consider using Redis or similar for production

# === Step 1: Send OTP ===
@router.post("/forgot-password")
async def forgot_password(
    data: ForgotPasswordRequest,
    settings: Settings = Depends(get_settings),
    twilio: TwilioClient = Depends(get_twilio_client)
):
    try:
        # Verify user exists with both email and phone
        user = await db.users.find_one({
            "email": data.email,
            "phone": data.phone
        })
        if not user:
            raise HTTPException(
                status_code=404,
                detail="No account found with this email and phone combination"
            )

        # Generate and store OTP
        otp = str(random.randint(100000, 999999))
        otp_store[data.phone] = {
            "otp": otp,
            "email": data.email,
            "timestamp": time.time()
        }

        # Send OTP via SMS
        message = await twilio.messages.create(
            body=f"🔐 Your CyberSentinel password reset OTP is {otp}",
            from_=settings.TWILIO_PHONE,
            to=data.phone
        )
        
        return {"message": "OTP sent successfully"}
    except Exception as e:
        logger.error(f"Forgot password error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# === Step 2: Verify OTP ===
@router.post("/verify-otp")
async def verify_otp(data: VerifyOtpRequest):
    stored_otp = otp_store.get(data.phone)
    if not stored_otp:
        raise HTTPException(status_code=400, detail="No OTP found. Request a new one.")
    if stored_otp['otp'] != data.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")

    # Optionally, check if OTP is expired (e.g., after 5 minutes)
    if time.time() - stored_otp['timestamp'] > 300:
        del otp_store[data.phone]  # Remove expired OTP
        raise HTTPException(status_code=400, detail="OTP expired. Request a new one.")

    del otp_store[data.phone]  # OTP used, remove it
    return {"message": "OTP verified successfully"}


# === Step 3: Reset Password ===
@router.post("/reset-password")
async def reset_password(data: ResetPasswordRequest):
    try:
        # Verify user exists
        user = await db.users.find_one({
            "email": data.email,
            "phone": data.phone
        })
        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        # Hash new password and update
        hashed_password = hash_password(data.new_password)
        result = await db.users.update_one(
            {"email": data.email},
            {"$set": {"password": hashed_password}}
        )

        if result.modified_count == 0:
            raise HTTPException(
                status_code=400,
                detail="Password update failed"
            )

        return {"message": "Password updated successfully"}
    except Exception as e:
        logger.error(f"Password reset error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
