import pymongo
from pymongo import MongoClient
from config.settings import settings

# Replace the connection string with your own MongoDB URI
CONNECTION_STRING = settings.MONGODB_URL

# Create a connection using MongoClient
def connection():
    client = MongoClient(CONNECTION_STRING)
    try:
        client.admin.command('ping')
        print("Pinged your deployment. You successfully connected to MongoDB!")
    except Exception as e:
        print(e)
    return client