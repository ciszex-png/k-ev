# Start file for shared hosting with a Python app panel (DirectAdmin / cPanel "Setup Python App").
# Passenger runs WSGI apps; the server is FastAPI (ASGI), so a2wsgi translates between them.
# Not needed on a VPS, where serwer.py runs on its own.
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from a2wsgi import ASGIMiddleware  # noqa: E402

from serwer import app  # noqa: E402

application = ASGIMiddleware(app)
