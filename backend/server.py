from fastapi import FastAPI, APIRouter, HTTPException, Depends, Query
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import httpx


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# External API URL
YML_API_BASE = "https://yml-control.com/api"

# Create the main app without a prefix
app = FastAPI(title="YML Control Web API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer(auto_error=False)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# ==================== MODELS ====================

class CheckEmailRequest(BaseModel):
    email: EmailStr

class CheckEmailResponse(BaseModel):
    ok: int
    isNew: Optional[bool] = None
    isActivatedUser: Optional[bool] = None
    error: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    code: Optional[str] = ""
    name: Optional[str] = ""

class LoginResponse(BaseModel):
    ok: int
    trial: Optional[bool] = None
    paid: Optional[bool] = None
    userName: Optional[str] = None
    authKey: Optional[str] = None
    error: Optional[str] = None

class RequestActivationRequest(BaseModel):
    email: EmailStr

class RequestPasswordResetRequest(BaseModel):
    email: EmailStr

class PasswordResetRequest(BaseModel):
    code: str
    password: str

class SaveControlParamRequest(BaseModel):
    id: int
    sig: str
    param: str
    value: str

class SaveDeviceNameRequest(BaseModel):
    id: int
    sig: str
    name: str

class SaveScheduleRequest(BaseModel):
    id: int
    sig: str
    schedule: str  # JSON string

class SaveUseScheduleRequest(BaseModel):
    id: int
    sig: str
    use: str

class SaveSensorNameRequest(BaseModel):
    id: int
    sig: str
    num: int
    name: str

class ChangeSensorRoleRequest(BaseModel):
    id: int
    sig: str
    num: int
    role: str

class RemoveSensorRequest(BaseModel):
    id: int
    sig: str
    num: int

class AttachDeviceRequest(BaseModel):
    id: int
    sig: str
    email: EmailStr

class SaveUserSettingsRequest(BaseModel):
    timeZone: str

class GenericResponse(BaseModel):
    ok: int
    error: Optional[str] = None


# ==================== HELPER FUNCTIONS ====================

def get_auth_key(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)) -> Optional[str]:
    """Extract auth key from Bearer token"""
    if credentials:
        return credentials.credentials
    return None


async def proxy_get_request(endpoint: str, params: Dict[str, Any] = None) -> Dict:
    """Make GET request to YML API"""
    if params is None:
        params = {}
    
    url = f"{YML_API_BASE}/{endpoint}"
    
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(url, params=params)
            return response.json()
    except Exception as e:
        logger.error(f"Error proxying GET to {endpoint}: {e}")
        return {"ok": 0, "error": f"Ошибка соединения с сервером: {str(e)}"}


async def proxy_post_request(endpoint: str, data: Dict[str, Any] = None) -> Dict:
    """Make POST request to YML API"""
    if data is None:
        data = {}
    
    url = f"{YML_API_BASE}/{endpoint}"
    
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                url,
                data=data,
                headers={"Content-Type": "application/x-www-form-urlencoded"}
            )
            return response.json()
    except Exception as e:
        logger.error(f"Error proxying POST to {endpoint}: {e}")
        return {"ok": 0, "error": f"Ошибка соединения с сервером: {str(e)}"}


# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/check-email")
async def check_email(request: CheckEmailRequest):
    """Check if email exists and is activated"""
    result = await proxy_get_request("app-v2/check-email", {"email": request.email})
    return result


@api_router.post("/auth/login")
async def login(request: LoginRequest):
    """Login/Register user"""
    result = await proxy_get_request("app-v2/complex-login", {
        "email": request.email,
        "password": request.password,
        "code": request.code or "",
        "name": request.name or ""
    })
    return result


@api_router.post("/auth/request-activation")
async def request_activation(request: RequestActivationRequest):
    """Request new activation email"""
    result = await proxy_post_request("app-v2/request-activation", {"email": request.email})
    return result


@api_router.post("/auth/request-password-reset")
async def request_password_reset(request: RequestPasswordResetRequest):
    """Request password reset code"""
    result = await proxy_post_request("app-v2/request-password-reset", {"email": request.email})
    return result


@api_router.post("/auth/password-reset")
async def password_reset(request: PasswordResetRequest):
    """Reset password with code"""
    result = await proxy_post_request("app-v2/password-reset", {
        "code": request.code,
        "password": request.password
    })
    return result


# ==================== DEVICE ENDPOINTS ====================

@api_router.get("/devices")
async def get_devices(authKey: str = Query(...)):
    """Get list of user devices"""
    result = await proxy_get_request("app-v2/devices", {"authKey": authKey})
    return result


@api_router.get("/device/{device_id}")
async def get_device(device_id: int, sig: str = Query(...), authKey: str = Query(...)):
    """Get single device info"""
    result = await proxy_get_request("app-v2/device", {
        "id": device_id,
        "sig": sig,
        "authKey": authKey
    })
    return result


@api_router.post("/device/control")
async def save_control_param(request: SaveControlParamRequest, authKey: str = Query(...)):
    """Save device control parameter"""
    result = await proxy_post_request("app-v2/save-control-param", {
        "id": request.id,
        "sig": request.sig,
        "param": request.param,
        "value": request.value,
        "authKey": authKey
    })
    return result


@api_router.post("/device/name")
async def save_device_name(request: SaveDeviceNameRequest, authKey: str = Query(...)):
    """Save device name"""
    result = await proxy_post_request("app-v2/save-device-name", {
        "id": request.id,
        "sig": request.sig,
        "name": request.name,
        "authKey": authKey
    })
    return result


@api_router.post("/device/attach")
async def attach_device(request: AttachDeviceRequest, authKey: str = Query(...)):
    """Attach device to user"""
    result = await proxy_post_request("app-v2/attach-device", {
        "id": request.id,
        "sig": request.sig,
        "email": request.email,
        "authKey": authKey
    })
    return result


# ==================== CHART ENDPOINTS ====================

@api_router.get("/device/{device_id}/chart/yml-tr")
async def get_chart_yml_tr(
    device_id: int,
    sig: str = Query(...),
    period: str = Query("day"),
    authKey: str = Query(...)
):
    """Get chart data for YML-TR device"""
    result = await proxy_get_request("app-v2/get-chart-yml-tr", {
        "id": device_id,
        "sig": sig,
        "period": period,
        "authKey": authKey
    })
    return result


@api_router.get("/device/{device_id}/chart/sten3")
async def get_chart_sten3(
    device_id: int,
    sig: str = Query(...),
    period: str = Query("day"),
    authKey: str = Query(...)
):
    """Get chart data for STEN3 device"""
    result = await proxy_get_request("app-v2/get-chart-sten3", {
        "id": device_id,
        "sig": sig,
        "period": period,
        "authKey": authKey
    })
    return result


@api_router.get("/device/{device_id}/chart/sten3-heater")
async def get_chart_sten3_heater(
    device_id: int,
    sig: str = Query(...),
    period: str = Query("day"),
    authKey: str = Query(...)
):
    """Get chart data for STEN3Heater device"""
    result = await proxy_get_request("app-v2/get-chart-sten3-heater", {
        "id": device_id,
        "sig": sig,
        "period": period,
        "authKey": authKey
    })
    return result


# ==================== SCHEDULE ENDPOINTS ====================

@api_router.get("/device/{device_id}/schedule")
async def get_device_schedule(
    device_id: int,
    sig: str = Query(...),
    authKey: str = Query(...)
):
    """Get device schedule"""
    result = await proxy_get_request("app-v2/get-device-schedule", {
        "id": device_id,
        "sig": sig,
        "authKey": authKey
    })
    return result


@api_router.post("/device/schedule")
async def save_device_schedule(request: SaveScheduleRequest, authKey: str = Query(...)):
    """Save device schedule"""
    result = await proxy_post_request("app-v2/save-device-schedule", {
        "id": request.id,
        "sig": request.sig,
        "schedule": request.schedule,
        "authKey": authKey
    })
    return result


@api_router.post("/device/use-schedule")
async def save_use_schedule(request: SaveUseScheduleRequest, authKey: str = Query(...)):
    """Enable/disable device schedule"""
    result = await proxy_post_request("app-v2/save-device-use-schedule", {
        "id": request.id,
        "sig": request.sig,
        "use": request.use,
        "authKey": authKey
    })
    return result


# ==================== SENSOR ENDPOINTS ====================

@api_router.post("/device/sensor/name")
async def save_sensor_name(request: SaveSensorNameRequest, authKey: str = Query(...)):
    """Save sensor name"""
    result = await proxy_post_request("app-v2/save-sensor-name", {
        "id": request.id,
        "sig": request.sig,
        "num": request.num,
        "name": request.name,
        "authKey": authKey
    })
    return result


@api_router.post("/device/sensor/role")
async def change_sensor_role(request: ChangeSensorRoleRequest, authKey: str = Query(...)):
    """Change sensor role"""
    result = await proxy_post_request("app-v2/change-sensor-role", {
        "id": request.id,
        "sig": request.sig,
        "num": request.num,
        "role": request.role,
        "authKey": authKey
    })
    return result


@api_router.post("/device/sensor/remove")
async def remove_sensor(request: RemoveSensorRequest, authKey: str = Query(...)):
    """Remove sensor"""
    result = await proxy_post_request("app-v2/remove-sensor", {
        "id": request.id,
        "sig": request.sig,
        "num": request.num,
        "authKey": authKey
    })
    return result


# ==================== USER SETTINGS ====================

@api_router.get("/user/settings")
async def get_user_settings(authKey: str = Query(...)):
    """Get user settings (timezone, etc)"""
    result = await proxy_get_request("app-v2/get-user-settings", {"authKey": authKey})
    return result


@api_router.post("/user/settings")
async def save_user_settings(request: SaveUserSettingsRequest, authKey: str = Query(...)):
    """Save user settings"""
    result = await proxy_post_request("app-v2/save-user-settings", {
        "timeZone": request.timeZone,
        "authKey": authKey
    })
    return result


# ==================== SOFTWARE UPDATE ====================

@api_router.get("/device/{device_id}/software/version")
async def get_next_soft_version(
    device_id: int,
    sig: str = Query(...),
    authKey: str = Query(...)
):
    """Check for software update"""
    result = await proxy_get_request("app-v2/get-next-soft-version", {
        "id": device_id,
        "sig": sig,
        "authKey": authKey
    })
    return result


# ==================== HEALTH CHECK ====================

@api_router.get("/")
async def root():
    return {"message": "YML Control Web API", "status": "ok"}


@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}


# ==================== UNIVERSAL PROXY ====================
# This allows the Expo web app to use the same API paths as mobile

from starlette.requests import Request
from starlette.responses import Response

@api_router.api_route("/app-v2/{path:path}", methods=["GET", "POST"])
async def proxy_app_v2(path: str, request: Request):
    """Universal proxy for app-v2 endpoints"""
    # Get query params
    params = dict(request.query_params)
    
    if request.method == "GET":
        result = await proxy_get_request(f"app-v2/{path}", params)
    else:
        # For POST, get form data
        try:
            form_data = await request.form()
            data = dict(form_data)
            data.update(params)
        except:
            data = params
        result = await proxy_post_request(f"app-v2/{path}", data)
    
    return result


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
