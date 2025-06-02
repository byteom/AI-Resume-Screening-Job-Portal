#!/usr/bin/env python3
"""
Setup script for the Job Portal Backend with MongoDB
"""

import os
import subprocess
import sys

def install_requirements():
    """Install Python requirements"""
    print("Installing Python requirements...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])

def check_mongodb_connection():
    """Check if MongoDB is accessible"""
    print("Checking MongoDB connection...")
    try:
        from pymongo import MongoClient
        from config import config
        
        config_name = os.environ.get('FLASK_ENV', 'development')
        app_config = config[config_name]
        
        client = MongoClient(app_config.MONGODB_URI)
        # Test connection
        client.admin.command('ping')
        print("✓ MongoDB connection successful!")
        
        # Create indexes for better performance
        db = client.get_database()
        
        # Create indexes
        db.users.create_index("email", unique=True)
        db.jobs.create_index("recruiter_id")
        db.applications.create_index([("job_id", 1), ("student_id", 1)], unique=True)
        
        print("✓ Database indexes created successfully!")
        
    except Exception as e:
        print(f"✗ MongoDB connection failed: {str(e)}")
        print("\nPlease ensure:")
        print("1. MongoDB is installed and running")
        print("2. Connection string in config.py is correct")
        print("3. For local MongoDB: mongodb://localhost:27017/job_portal")
        print("4. For MongoDB Atlas: check your connection string and network access")
        return False
    
    return True

def main():
    print("Setting up Job Portal Backend with MongoDB...")
    print("="*50)
    
    # Install requirements
    install_requirements()
    
    # Check MongoDB connection
    if not check_mongodb_connection():
        print("\n❌ Setup failed due to MongoDB connection issues")
        return
    
    print("\n" + "="*50)
    print("✅ Setup completed successfully!")
    print("="*50)
    print("\nIMPORTANT: Don't forget to:")
    print("1. Copy .env.example to .env and fill in your values:")
    print("   - GEMINI_API_KEY: Get from https://makersuite.google.com/app/apikey")
    print("   - MONGODB_URI: Your MongoDB connection string")
    print("   - SECRET_KEY: A secure secret key for production")
    print("\n2. Make sure MongoDB is running:")
    print("   - Local: Start MongoDB service")
    print("   - Atlas: Ensure network access is configured")
    print("\nTo start the server, run:")
    print("python app.py")

if __name__ == "__main__":
    main()