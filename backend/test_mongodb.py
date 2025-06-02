#!/usr/bin/env python3
"""
Simple MongoDB connection test script
"""

import os
from pymongo import MongoClient
from config import config

def test_mongodb_connection():
    """Test MongoDB connection and basic operations"""
    try:
        # Load configuration
        config_name = os.environ.get('FLASK_ENV', 'development')
        app_config = config[config_name]
        
        print(f"Testing MongoDB connection to: {app_config.MONGODB_URI}")
        
        # Connect to MongoDB
        client = MongoClient(app_config.MONGODB_URI)
        
        # Test connection
        client.admin.command('ping')
        print("✓ MongoDB connection successful!")
        
        # Get database
        db = client.get_database()
        print(f"✓ Connected to database: {db.name}")
        
        # Test collections
        collections = ['users', 'jobs', 'applications']
        for collection_name in collections:
            collection = db[collection_name]
            count = collection.count_documents({})
            print(f"✓ Collection '{collection_name}': {count} documents")
        
        # Test write operation
        test_collection = db.test
        test_doc = {'test': True, 'timestamp': 'now'}
        result = test_collection.insert_one(test_doc)
        print(f"✓ Test write successful: {result.inserted_id}")
        
        # Clean up test document
        test_collection.delete_one({'_id': result.inserted_id})
        print("✓ Test cleanup successful")
        
        print("\n🎉 All MongoDB tests passed!")
        return True
        
    except Exception as e:
        print(f"❌ MongoDB connection failed: {str(e)}")
        print("\nTroubleshooting tips:")
        print("1. Check if MongoDB is running")
        print("2. Verify connection string in config.py")
        print("3. For Atlas: check network access and credentials")
        return False

if __name__ == "__main__":
    test_mongodb_connection()