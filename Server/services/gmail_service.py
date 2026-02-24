import os.path
import base64
import json
from datetime import datetime
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from email.mime.text import MIMEText
from typing import List, Dict, Any, Optional
from motor.motor_asyncio import AsyncIOMotorClient
from config.settings import settings

# If modifying these SCOPES, delete the file token.json.
SCOPES = [
    'https://www.googleapis.com/auth/gmail.readonly',
    'https://www.googleapis.com/auth/gmail.send',
    'https://www.googleapis.com/auth/gmail.modify'
]

CREDENTIALS_FILE = 'static/GoogleConsoleCred.json'

class GmailService:
    def __init__(self):
        # Initialize Motor client using the configured MONGODB_URL
        self.client = AsyncIOMotorClient(settings.MONGODB_URL)
        self.db = self.client.matrix_mail_db
        self.collection = self.db.oauth_tokens

    async def save_token(self, user_email: str, creds: Credentials):
        """Saves or updates OAuth2 tokens in MongoDB."""
        token_data = {
            "user_email": user_email,
            "token": creds.token,
            "refresh_token": creds.refresh_token,
            "token_uri": creds.token_uri,
            "client_id": creds.client_id,
            "client_secret": creds.client_secret,
            "scopes": creds.scopes,
            "expiry": creds.expiry.isoformat() if creds.expiry else None,
            "updated_at": datetime.utcnow().isoformat()
        }
        await self.collection.update_one(
            {"user_email": user_email},
            {"$set": token_data},
            upsert=True
        )

    async def load_token(self, user_email: str) -> Optional[Credentials]:
        """Loads and refreshes OAuth2 credentials from MongoDB."""
        doc = await self.collection.find_one({"user_email": user_email})
        if not doc:
            return None
        
        creds = Credentials(
            token=doc.get("token"),
            refresh_token=doc.get("refresh_token"),
            token_uri=doc.get("token_uri"),
            client_id=doc.get("client_id"),
            client_secret=doc.get("client_secret"),
            scopes=doc.get("scopes")
        )
        
        # Refresh the token if it's expired
        if creds and creds.expired and creds.refresh_token:
            try:
                creds.refresh(Request())
                await self.save_token(user_email, creds)
            except Exception as e:
                print(f"Failed to refresh token: {e}")
                return None
            
        return creds

    def get_auth_url(self) -> str:
        """Generates the authorization URL for the first time login."""
        flow = Flow.from_client_secrets_file(
            CREDENTIALS_FILE, 
            scopes=SCOPES,
            redirect_uri='http://localhost:8000/matrixmail/mail/oauth2callback'
        )
        auth_url, _ = flow.authorization_url(prompt='consent', access_type='offline')
        return auth_url

    async def fetch_token_and_save(self, code: str):
        """Exchanges auth code for tokens and saves to DB."""
        flow = Flow.from_client_secrets_file(
            CREDENTIALS_FILE, 
            scopes=SCOPES,
            redirect_uri='http://localhost:8000/matrixmail/mail/oauth2callback'
        )
        flow.fetch_token(code=code)
        creds = flow.credentials
        
        # In a multi-user app, we'd get the email from the service discovery
        service = build('gmail', 'v1', credentials=creds)
        profile = service.users().getProfile(userId='me').execute()
        user_email = profile.get('emailAddress')
        
        await self.save_token(user_email, creds)
        return user_email

    async def get_messages_by_label(self, user_email: str, label_ids: List[str], max_results: int = 15) -> List[Dict[str, Any]]:
        """Fetches the user's messages by specific labels from Gmail API."""
        creds = await self.load_token(user_email)
        if not creds:
            return []

        try:
            service = build('gmail', 'v1', credentials=creds)
            results = service.users().messages().list(userId='me', labelIds=label_ids, maxResults=max_results).execute()
            messages = results.get('messages', [])

            email_list = []
            for msg in messages:
                txt = service.users().messages().get(userId='me', id=msg['id'], format='full').execute()
                payload = txt.get('payload', {})
                headers = payload.get('headers', [])
                
                subject = next((h['value'] for h in headers if h['name'].lower() == 'subject'), 'No Subject')
                sender = next((h['value'] for h in headers if h['name'].lower() == 'from'), 'Unknown')
                date = next((h['value'] for h in headers if h['name'].lower() == 'date'), '')
                
                snippet = txt.get('snippet', '')
                
                content = ""
                if 'parts' in payload:
                    for part in payload['parts']:
                        if part['mimeType'] == 'text/html':
                            data = part['body'].get('data')
                            if data:
                                content = base64.urlsafe_b64decode(data).decode()
                                break
                    if not content:
                         for part in payload['parts']:
                            if part['mimeType'] == 'text/plain':
                                data = part['body'].get('data')
                                if data:
                                    content = base64.urlsafe_b64decode(data).decode()
                                    break
                else:
                    data = payload.get('body', {}).get('data')
                    if data:
                        content = base64.urlsafe_b64decode(data).decode()

                email_list.append({
                    "id": msg['id'],
                    "from": sender,
                    "email": sender,
                    "subject": subject,
                    "date": date,
                    "snippet": snippet,
                    "read": 'UNREAD' not in txt.get('labelIds', []),
                    "content": content
                })
            
            return email_list

        except HttpError as error:
            print(f'An error occurred: {error}')
            return []

    async def send_email(self, user_email: str, to: str, subject: str, html_content: str, thread_id: Optional[str] = None):
        """Sends an email using the Gmail API."""
        creds = await self.load_token(user_email)
        if not creds:
            return {"status": "error", "message": "Not authenticated"}

        try:
            service = build('gmail', 'v1', credentials=creds)
            message = MIMEText(html_content, 'html')
            message['to'] = to
            message['subject'] = subject
            
            raw_message = base64.urlsafe_b64encode(message.as_bytes()).decode()
            body = {'raw': raw_message}
            if thread_id:
                body['threadId'] = thread_id

            service.users().messages().send(userId='me', body=body).execute()
            return {"status": "success", "message": f"Email sent to {to}"}
        except Exception as e:
            return {"status": "error", "message": str(e)}

# In a multi-user app we might want to store more state, but for now this singleton works
gmail_service = GmailService()
