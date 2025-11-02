from fastapi import APIRouter, Request
import hashlib
import os

router = APIRouter(prefix="/integrity", tags=["File Integrity"])

# Simulated database (you can replace this with MongoDB)
file_hash_db = {}

@router.post("/check")
async def check_integrity(request: Request):
    data = await request.json()
    filename = data.get("filename")
    filehash = data.get("filehash")

    if not filename or not filehash:
        return {"status": "Failed ❌", "message": "Filename or file hash missing"}

    # Check if file already known
    if filename in file_hash_db:
        if file_hash_db[filename] == filehash:
            return {"status": "Integrity Verified ✅", "message": "File is unchanged"}
        else:
            file_hash_db[filename] = filehash
            return {"status": "Modified ⚠️", "message": "File hash changed — integrity breach!"}
    else:
        file_hash_db[filename] = filehash
        return {"status": "Stored 🆕", "message": "File hash saved for future comparison"}
