from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings
import ssl
import certifi

client: AsyncIOMotorClient = None
db = None


def _make_ssl_context() -> ssl.SSLContext:
    """PyMongo 4.7 + OpenSSL 3.0 compatible SSL context."""
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    ctx.load_verify_locations(certifi.where())
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    # Lower cipher security level — fixes TLSV1_ALERT_INTERNAL_ERROR with OpenSSL 3.0
    ctx.set_ciphers("DEFAULT@SECLEVEL=0")
    return ctx


async def connect_db():
    global client, db
    # PyMongo 4.x accepts tlsCAFile + tlsAllowInvalidCertificates for Atlas on Py3.11
    client = AsyncIOMotorClient(
        settings.MONGO_URI,
        tls=True,
        tlsCAFile=certifi.where(),
        tlsAllowInvalidCertificates=True,
        tlsAllowInvalidHostnames=True,
        serverSelectionTimeoutMS=30000,
        connectTimeoutMS=30000,
        socketTimeoutMS=30000,
    )
    db = client.plantguide
    await db.command("ping")
    print("✅ MongoDB connected")


async def close_db():
    global client
    if client:
        client.close()
        print("MongoDB connection closed")


def get_db():
    return db
