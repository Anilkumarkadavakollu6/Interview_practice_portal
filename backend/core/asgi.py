import os

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "core.settings")

# IMPORTANT: get_asgi_application() must be called BEFORE any
# other Django imports to avoid AppRegistryNotReady errors
from django.core.asgi import get_asgi_application
django_asgi_app = get_asgi_application()

from channels.routing import ProtocolTypeRouter, URLRouter
from channels.security.websocket import AllowedHostsOriginValidator
import interviews.routing

application = ProtocolTypeRouter({
    "http": django_asgi_app,
    "websocket": AllowedHostsOriginValidator(
        URLRouter(interviews.routing.websocket_urlpatterns)
    ),
})