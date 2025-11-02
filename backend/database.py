from pymongo import MongoClient
from dotenv import load_dotenv
import os
from pymongo import MongoClient

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
client = MongoClient(MONGO_URL)
client = MongoClient("mongodb://localhost:27017/")
db = client["cybersentinel"]
users_col = db["users"]
# Database
db = client["cybersentinel"]

# Collections
users_col = db["users"]
encrypt_logs = db["encrypt_logs"]
integrity_logs = db["integrity_logs"]
network_logs = db["network_logs"]
phishing_logs = db["phishing_logs"]
