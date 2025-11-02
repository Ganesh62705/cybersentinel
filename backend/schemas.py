from pydantic import BaseModel, EmailStr

# === Auth ===
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class ForgotPassword(BaseModel):
    email: EmailStr
    new_password: str

# === Encrypt/Decrypt ===
class EncryptDecryptData(BaseModel):
    filename: str
    action: str

# === Integrity ===
class IntegrityData(BaseModel):
    filename: str
    hash_value: str
    status: str

# === Network ===
class NetworkData(BaseModel):
    ip_address: str
    status: str

# === Phishing ===
class PhishingData(BaseModel):
    url: str
    result: str
