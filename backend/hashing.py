try:
    from passlib.context import CryptContext
    from pydantic import validator, ValidationError
    import logging
    import time
    from typing import Optional
except ImportError:
    raise ImportError(
        "Please install required packages:\n"
        "pip install passlib bcrypt pydantic"
    )

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class HashingError(Exception):
    """Custom exception for hashing operations"""
    pass

class PasswordValidator:
    @validator('password')
    def validate_password(cls, password: str) -> str:
        if len(password) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if not any(c.isupper() for c in password):
            raise ValueError("Password must contain at least one uppercase letter")
        if not any(c.islower() for c in password):
            raise ValueError("Password must contain at least one lowercase letter")
        if not any(c.isdigit() for c in password):
            raise ValueError("Password must contain at least one number")
        return password

# Initialize password context with bcrypt
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto",
    bcrypt__rounds=12  # Adjust rounds as needed
)

def hash_password(password: str, validate: bool = True) -> str:
    try:
        start_time = time.perf_counter()
        if validate:
            validate_password(password)
        hashed = pwd_context.hash(password)
        duration = time.perf_counter() - start_time
        logger.debug(f"Password hashing took {duration:.3f} seconds")
        return hashed
    except Exception as e:
        logger.error(f"Password hashing failed: {str(e)}")
        raise HashingError(f"Password hashing failed: {str(e)}")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        start_time = time.perf_counter()
        result = pwd_context.verify(plain_password, hashed_password)
        duration = time.perf_counter() - start_time
        logger.debug(f"Password verification took {duration:.3f} seconds")
        return result
    except Exception as e:
        logger.error(f"Password verification failed: {str(e)}")
        raise HashingError(f"Password verification failed: {str(e)}")
