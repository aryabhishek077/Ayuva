import os
import logging
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

logger = logging.getLogger("ayuva.database")
logging.basicConfig(level=logging.INFO)

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:postgres@localhost:5432/ayuva_db"
)
FALLBACK_SQLITE_URL = "sqlite:///./ayuva.db"

engine = None
active_db_type = "postgresql"

if DATABASE_URL.startswith("postgresql"):
    try:
        test_engine = create_engine(DATABASE_URL, pool_pre_ping=True)
        with test_engine.connect():
            pass
        engine = test_engine
        active_db_type = "postgresql"
        logger.info(f"Connected successfully to primary PostgreSQL database: {DATABASE_URL}")
    except Exception as e:
        logger.warning(
            f"PostgreSQL connection at {DATABASE_URL} failed ({e}). "
            f"Falling back to local SQLite database: {FALLBACK_SQLITE_URL} for development."
        )
        engine = create_engine(
            FALLBACK_SQLITE_URL,
            connect_args={"check_same_thread": False}
        )
        active_db_type = "sqlite"
else:
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {}
    )
    active_db_type = "sqlite" if "sqlite" in DATABASE_URL else "other"

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
