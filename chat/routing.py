from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/chat/(?P<access_code>\w{8})/$', consumers.ChatConsumer.as_asgi()),
]
