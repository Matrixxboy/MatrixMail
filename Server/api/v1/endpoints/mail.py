from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import RedirectResponse
from pydantic import BaseModel
from services.gmail_service import gmail_service
from typing import Optional, List

router = APIRouter()

# For a simple demo, we'll store the "current" user email in session or a cookie
# In a real app, this would come from an Auth token (JWT)
CURRENT_USER_PLACEHOLDER = "utsav@example.com" # Default placeholder

class EmailRequest(BaseModel):
    to_email: str
    subject: str
    html_content: str

class ReplyRequest(BaseModel):
    to_email: str
    subject: str
    html_content: str
    original_message_id: str

async def get_current_user_email(user_email: str):
    if user_email == CURRENT_USER_PLACEHOLDER:
        latest = await gmail_service.collection.find_one(sort=[("updated_at", -1)])
        if latest:
            return latest["user_email"]
    return user_email

@router.get("/auth-url")
async def get_auth_url(user_email: str = CURRENT_USER_PLACEHOLDER):
    target_email = await get_current_user_email(user_email)
    creds = await gmail_service.load_token(target_email)
    if creds:
        return {"authenticated": True}
    return {"authenticated": False, "auth_url": gmail_service.get_auth_url()}

@router.get("/oauth2callback")
async def oauth2callback(code: str):
    try:
        user_email = await gmail_service.fetch_token_and_save(code)
        return RedirectResponse(url=f"http://localhost:5173?auth=success&email={user_email}")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

async def fetch_folder(user_email: str, labels: List[str]):
    target_email = await get_current_user_email(user_email)
    creds = await gmail_service.load_token(target_email)
    if not creds:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    emails = await gmail_service.get_messages_by_label(target_email, labels)
    return {"status": "success", "data": emails}

@router.get("/inbox")
async def get_inbox(user_email: str = CURRENT_USER_PLACEHOLDER):
    return await fetch_folder(user_email, ['INBOX'])

@router.get("/sent")
async def get_sent(user_email: str = CURRENT_USER_PLACEHOLDER):
    return await fetch_folder(user_email, ['SENT'])

@router.get("/drafts")
async def get_drafts(user_email: str = CURRENT_USER_PLACEHOLDER):
    return await fetch_folder(user_email, ['DRAFT'])

@router.get("/trash")
async def get_trash(user_email: str = CURRENT_USER_PLACEHOLDER):
    return await fetch_folder(user_email, ['TRASH'])

@router.post("/send")
async def send_email(request: EmailRequest, user_email: str = CURRENT_USER_PLACEHOLDER):
    target_email = await get_current_user_email(user_email)
    creds = await gmail_service.load_token(target_email)
    if not creds:
        raise HTTPException(status_code=401, detail="Authentication required")
        
    result = await gmail_service.send_email(
        user_email=target_email,
        to=request.to_email,
        subject=request.subject,
        html_content=request.html_content
    )
    if result["status"] == "error":
        raise HTTPException(status_code=500, detail=result["message"])
    return result

@router.post("/reply")
async def reply_email(request: ReplyRequest, user_email: str = CURRENT_USER_PLACEHOLDER):
    target_email = await get_current_user_email(user_email)
    creds = await gmail_service.load_token(target_email)
    if not creds:
        raise HTTPException(status_code=401, detail="Authentication required")
        
    result = await gmail_service.send_email(
        user_email=target_email,
        to=request.to_email,
        subject=request.subject,
        html_content=request.html_content,
        thread_id=request.original_message_id
    )
    if result["status"] == "error":
        raise HTTPException(status_code=500, detail=result["message"])
    return result
