# backend/network.py
from fastapi import APIRouter, HTTPException
import psutil
import socket
from datetime import datetime

router = APIRouter(prefix="/network", tags=["Network Monitoring"])

# ========== Endpoint 1: Network Usage ==========
@router.get("/usage")
def get_network_usage():
    """Returns live network I/O usage in bytes sent and received"""
    try:
        net_io = psutil.net_io_counters()
        data = {
            "bytes_sent": net_io.bytes_sent,
            "bytes_recv": net_io.bytes_recv,
            "packets_sent": net_io.packets_sent,
            "packets_recv": net_io.packets_recv,
            "timestamp": datetime.now().isoformat()
        }
        return {"status": "success", "data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching network usage: {str(e)}")


# ========== Endpoint 2: Active Connections ==========
@router.get("/connections")
def get_active_connections():
    """Returns a list of active network connections"""
    try:
        connections = []
        for conn in psutil.net_connections(kind='inet'):
            if conn.raddr:
                connections.append({
                    "local_ip": conn.laddr.ip,
                    "local_port": conn.laddr.port,
                    "remote_ip": conn.raddr.ip,
                    "remote_port": conn.raddr.port,
                    "status": conn.status
                })
        return {"status": "success", "connections": connections}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching connections: {str(e)}")
