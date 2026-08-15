import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.core.config import settings
from app.core.logging import logger

class EmailService:
    @staticmethod
    def send_email(to_email: str, subject: str, html_content: str):
        if not settings.SMTP_HOST:
            logger.info(f"========== EMAIL SIMULATION ==========")
            logger.info(f"To: {to_email}")
            logger.info(f"Subject: {subject}")
            logger.info(f"Content: {html_content}")
            logger.info(f"======================================")
            return

        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = settings.SMTP_FROM_EMAIL
            msg["To"] = to_email
            msg.attach(MIMEText(html_content, "html"))

            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
                server.starttls()
                if settings.SMTP_USER and settings.SMTP_PASSWORD:
                    server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.sendmail(settings.SMTP_FROM_EMAIL, to_email, msg.as_string())
            logger.info(f"Successfully sent email to {to_email}")
        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {e}")

    @classmethod
    def send_verification_email(cls, to_email: str, verify_url: str):
        subject = "Verify your JusticeAI Account"
        html = f"""
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; rounded: 12px;">
            <h2 style="color: #4f46e5;">JusticeAI — Email Verification</h2>
            <p>Welcome to <strong>JusticeAI</strong>, the AI Judiciary Case Backlog Reduction System.</p>
            <p>Please click the button below to verify your email address:</p>
            <p style="margin: 30px 0;">
                <a href="{verify_url}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Verify Email Address</a>
            </p>
            <p style="font-size: 12px; color: #64748b;">Or copy and paste this link into your browser: <br/><code>{verify_url}</code></p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;"/>
            <p style="font-size: 11px; color: #94a3b8;">This is an automated system email. Do not reply to this message.</p>
        </div>
        """
        cls.send_email(to_email, subject, html)

    @classmethod
    def send_password_reset_email(cls, to_email: str, reset_url: str):
        subject = "Reset your JusticeAI Password"
        html = f"""
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; rounded: 12px;">
            <h2 style="color: #4f46e5;">JusticeAI — Password Reset</h2>
            <p>We received a request to reset your password for your <strong>JusticeAI</strong> account.</p>
            <p>Click the button below to set a new password (link expires in 15 minutes):</p>
            <p style="margin: 30px 0;">
                <a href="{reset_url}" style="background-color: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Reset Password</a>
            </p>
            <p style="font-size: 12px; color: #64748b;">Or copy and paste this link into your browser: <br/><code>{reset_url}</code></p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;"/>
            <p style="font-size: 11px; color: #94a3b8;">If you did not request a password reset, please ignore this email.</p>
        </div>
        """
        cls.send_email(to_email, subject, html)
