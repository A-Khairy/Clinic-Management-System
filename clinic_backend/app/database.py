from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Replace 'username', 'password', 'localhost', and 'clinic_db' with your actual PostgreSQL credentials
SQLALCHEMY_DATABASE_URL = "postgresql://postgres:Dreams_23*@localhost:5432/clinic_db"

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()