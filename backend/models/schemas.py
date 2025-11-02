from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)

class UserModel(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id")
    email: EmailStr
    hashed_password: str
    full_name: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_encoders = {ObjectId: str}
        populate_by_name = True

class SecurityLogBase(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id")
    user_id: PyObjectId
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_encoders = {ObjectId: str}
        populate_by_name = True

class EncryptionLog(SecurityLogBase):
    operation: str
    input_text: str
    output_text: str

class NetworkScan(SecurityLogBase):
    ip_address: str
    scan_results: Dict
    file_path: Optional[str] = None

class PhishingReport(SecurityLogBase):
    url: str
    is_phishing: bool
    confidence_score: float

class IntegrityCheck(SecurityLogBase):
    file_hash: str
    file_name: str
    status: str
