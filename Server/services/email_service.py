import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from typing import List, Optional

class EmailService:
    def __init__(self):
        self.smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.smtp_user = os.getenv("SMTP_USER", "")
        self.smtp_pass = os.getenv("SMTP_PASS", "")

    def send_html_email(
        self, 
        to_email: str, 
        subject: str, 
        html_content: str, 
        reply_to: Optional[str] = None
    ):
        if not self.smtp_user or not self.smtp_pass:
            # For demonstration purposes, we'll log it if credentials are missing
            print(f"SMTP credentials missing. Would have sent to {to_email}: {subject}")
            return {"status": "debug", "message": "Email logged but not sent (credentials missing)"}

        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = self.smtp_user
        msg["To"] = to_email
        
        if reply_to:
            msg["Reply-To"] = reply_to

        # Add HTML content
        part = MIMEText(html_content, "html")
        msg.attach(part)

        try:
            with smtplib.SMTP(self.smtp_host, self.smtp_port) as server:
                server.starttls()
                server.login(self.smtp_user, self.smtp_pass)
                server.send_message(msg)
            return {"status": "success", "message": f"Email sent to {to_email}"}
        except Exception as e:
            print(f"Failed to send email: {e}")
            return {"status": "error", "message": f"Failed to send email: {str(e)}"}

email_service = EmailService()
