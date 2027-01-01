from getpass import getpass
from werkzeug.security import generate_password_hash

username = input("Choose admin username: ").strip()

password = getpass("Choose admin password: ")
confirm = getpass("Confirm admin password: ")

if not username:
    raise SystemExit("Username cannot be empty.")

if len(password) < 12:
    raise SystemExit("Use a password of at least 12 characters.")

if password != confirm:
    raise SystemExit("Passwords do not match.")

print("\nAdd these values to backend/.env:\n")
print(f"ADMIN_USERNAME={username}")
print(f"ADMIN_PASSWORD_HASH={generate_password_hash(password)}")
