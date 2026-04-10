import os
import pathlib

# Must be set BEFORE any ssl/pymongo import — fixes OpenSSL 3.0 cipher negotiation
# with MongoDB Atlas on Python 3.11 (TLSV1_ALERT_INTERNAL_ERROR)
os.environ.setdefault(
    "OPENSSL_CONF",
    str(pathlib.Path(__file__).parent / "openssl.cnf")
)

import uvicorn

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
