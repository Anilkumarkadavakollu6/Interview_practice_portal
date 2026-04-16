from django.urls import re_path
from channels.generic.websocket import AsyncWebsocketConsumer
import json
import logging

logger = logging.getLogger(__name__)


class TranscribeConsumer(AsyncWebsocketConsumer):
    """
    Lightweight WebSocket consumer.
    We no longer call Gemini every 1.5 seconds — that burns free tier quota instantly.
    The browser Web Speech API handles live transcript display for free.
    This consumer just keeps the connection alive and acknowledges audio chunks.
    Gemini is called ONCE at the end via the HTTP /api/upload/ endpoint.
    """

    async def connect(self):
        await self.accept()
        logger.info("TranscribeConsumer: connected")

    async def disconnect(self, close_code):
        logger.info("TranscribeConsumer: disconnected")

    async def receive(self, text_data=None, bytes_data=None):
        # Audio chunks arrive here but we don't forward to Gemini in real time.
        # The browser SpeechRecognition API already shows live text to the user.
        # We just silently accept and discard — the full audio blob is submitted
        # via POST /api/upload/ when the user clicks Stop, which calls Gemini once.
        pass


websocket_urlpatterns = [
    re_path(r"^ws/transcribe/$", TranscribeConsumer.as_asgi()),
]