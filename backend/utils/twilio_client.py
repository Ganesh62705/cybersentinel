from fastapi import HTTPException, Depends
from twilio.rest import Client
from config.settings import Settings, get_settings
import logging

logger = logging.getLogger(__name__)

async def get_twilio_client(settings: Settings = Depends(get_settings)) -> Client:
    """Get configured Twilio client with validation"""
    if not all([settings.TWILIO_SID, settings.TWILIO_AUTH_TOKEN, settings.TWILIO_PHONE]):
        logger.error("Missing Twilio configuration")
        raise HTTPException(
            status_code=500,
            detail="Twilio configuration is incomplete"
        )
    
    try:
        client = Client(settings.TWILIO_SID, settings.TWILIO_AUTH_TOKEN)
        return client
    except Exception as e:
        logger.error(f"Twilio client initialization failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to initialize Twilio client")
