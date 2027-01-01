
import requests
import getpass
import uuid
import sys

BASE_URL = "http://127.0.0.1:5000"

session = requests.Session()

username = input("Admin username: ")
password = getpass.getpass("Admin password: ")

# 1. Admin login
login = session.post(
    f"{BASE_URL}/api/admin/login",
    json={"username": username, "password": password}
)

print("\nLOGIN:", login.status_code, login.text)

if login.status_code != 200:
    sys.exit("Login failed. Check credentials or Flask logs.")

# 2. Create a temporary test project
slug = "api-test-" + uuid.uuid4().hex[:8]

project = {
    "title": "API Test Project",
    "slug": slug,
    "category": "Regression",
    "description": "Temporary project for API testing.",
    "dataset": "Test dataset",
    "problem": "Testing project creation.",
    "algorithms": ["Linear Regression"],
    "objective": ["Test CRUD API"],
    "workflow": ["Data preparation", "Model training"],
    "evaluation": ["MAE", "R2"],
    "status": "Published"
}

created = session.post(
    f"{BASE_URL}/api/admin/projects",
    json=project
)

print("\nCREATE:", created.status_code, created.text)

if created.status_code != 201:
    sys.exit("Project creation failed.")

# 3. Check public projects
public = session.get(f"{BASE_URL}/api/projects")

print("\nPUBLIC PROJECTS:", public.status_code)

found = any(
    item.get("slug") == slug
    for item in public.json().get("projects", [])
)

print("Project visible publicly:", found)

# 4. Delete temporary project
deleted = session.delete(
    f"{BASE_URL}/api/admin/projects/{slug}"
)

print("\nDELETE:", deleted.status_code, deleted.text)

if deleted.status_code == 200 and found:
    print("\nSUCCESS: Project CRUD API test passed!")
else:
    print("\nSome tests failed. Share the output.")
    
