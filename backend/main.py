from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import auth, encrypt_decrypt, integrity, network, phishing, dashboard
from auth_forgot_password import router as forgot_router
from config.database import connect_and_check_db

app = FastAPI(title="CyberSentinel Backend (MongoDB)")

@app.on_event("startup")
async def startup_db_client():
    await connect_and_check_db()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
    print("MongoDB connection closed")

# CORS setup (for React frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Replace with your frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include route files
app.include_router(auth.router)
app.include_router(encrypt_decrypt.router)
app.include_router(integrity.router)
app.include_router(network.router)
app.include_router(phishing.router)
app.include_router(dashboard.router)
app.include_router(forgot_router)

@app.get("/")

def home():
    return {"message": "🚀 CyberSentinel Backend with MongoDB is Running!"}
