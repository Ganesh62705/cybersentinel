from motor import motor_asyncio
from typing import Dict, Any
import asyncio
import os
import logging

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Database configuration
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = "cybersentinel"
MAX_POOL_SIZE = 10
MIN_POOL_SIZE = 1

# Initialize client without connecting
client = motor_asyncio.AsyncIOMotorClient(
    MONGODB_URL,
    maxPoolSize=MAX_POOL_SIZE,
    minPoolSize=MIN_POOL_SIZE,
    serverSelectionTimeoutMS=5000,
)
db = client[DATABASE_NAME]

# Collections
users = db.users
encryption_logs = db.encryption_logs
network_scans = db.network_scans
phishing_reports = db.phishing_reports
integrity_checks = db.integrity_checks
dashboard_stats = db.dashboard_stats

async def connect_and_check_db():
    try:
        await client.admin.command('ping')
        logger.info("Successfully connected to MongoDB")
    except Exception as e:
        logger.error(f"Failed to connect to MongoDB: {e}")
        raise
