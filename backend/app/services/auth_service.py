import sqlite3
import hashlib
import os

DB_FILE = "users.db"

def init_db():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            email TEXT PRIMARY KEY,
            password_hash TEXT NOT NULL,
            salt TEXT NOT NULL,
            gemini_api_key TEXT
        )
    """)
    # Pre-populate a default user to make onboarding instant
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0:
        pwdhash, salt = hash_password("password")
        cursor.execute(
            "INSERT INTO users (email, password_hash, salt, gemini_api_key) VALUES (?, ?, ?, ?)",
            ("test@example.com", pwdhash, salt, None)
        )
    conn.commit()
    conn.close()

# Hash password using PBKDF2 HMAC SHA-256
def hash_password(password: str, salt: bytes = None) -> tuple[str, str]:
    if salt is None:
        salt = os.urandom(16)
    pwdhash = hashlib.pbkdf2_hmac(
        'sha256', 
        password.encode('utf-8'), 
        salt, 
        100000
    )
    return pwdhash.hex(), salt.hex()

def signup_user(email: str, password: str, api_key: str = None) -> dict:
    email = email.strip().lower()
    if not email or not password:
        return {"status": "error", "message": "Email and password cannot be empty."}
        
    init_db()
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    try:
        # Check if user already exists
        cursor.execute("SELECT email FROM users WHERE email = ?", (email,))
        if cursor.fetchone():
            return {"status": "error", "message": "Email already registered."}
        
        pwdhash, salt = hash_password(password)
        cursor.execute(
            "INSERT INTO users (email, password_hash, salt, gemini_api_key) VALUES (?, ?, ?, ?)",
            (email, pwdhash, salt, api_key)
        )
        conn.commit()
        return {"status": "success", "message": "User registered successfully."}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

def login_user(email: str, password: str) -> dict:
    email = email.strip().lower()
    if not email or not password:
        return {"status": "error", "message": "Email and password cannot be empty."}
        
    init_db()
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT password_hash, salt, gemini_api_key FROM users WHERE email = ?", (email,))
        row = cursor.fetchone()
        if not row:
            return {"status": "error", "message": "Invalid email or password."}
        
        db_hash, db_salt, gemini_api_key = row
        input_hash, _ = hash_password(password, bytes.fromhex(db_salt))
        
        if input_hash == db_hash:
            return {
                "status": "success", 
                "user": {
                    "email": email,
                    "gemini_api_key": gemini_api_key
                }
            }
        else:
            return {"status": "error", "message": "Invalid email or password."}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

def update_api_key(email: str, api_key: str) -> dict:
    email = email.strip().lower()
    init_db()
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE users SET gemini_api_key = ? WHERE email = ?", (api_key, email))
        conn.commit()
        return {"status": "success", "message": "API Key updated successfully."}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()
