"""
Database initialization script for Echoes application.
This script creates all database tables and sets up the initial schema.
"""

from sqlalchemy import create_engine
from database import Base, engine
from models import *  # Import all models to ensure they're registered

def init_database():
    """Initialize the database with all tables."""
    print("🗄️ Initializing Echoes database...")
    
    try:
        # Create all tables
        Base.metadata.create_all(bind=engine)
        print("✅ Database tables created successfully!")
        
        # Verify tables were created
        from sqlalchemy import inspect
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        
        print(f"📊 Created {len(tables)} tables:")
        for table in tables:
            print(f"  - {table}")
            
        return True
        
    except Exception as e:
        print(f"❌ Error initializing database: {e}")
        return False

if __name__ == "__main__":
    success = init_database()
    if success:
        print("\n🎉 Database initialization completed!")
        print("You can now run the demo data script: python demo_data.py")
    else:
        print("\n💥 Database initialization failed!")
        exit(1)
