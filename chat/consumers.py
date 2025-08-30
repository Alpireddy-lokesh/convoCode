import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.utils import timezone
from .models import Room, Message

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.access_code = self.scope['url_route']['kwargs']['access_code']
        self.room_group_name = f"chat_{self.access_code}"
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    @database_sync_to_async
    def save_message(self, room_access_code, username, content):
        try:
            room = Room.objects.get(access_code=room_access_code)
            return Message.objects.create(room=room, username=username, content=content)
        except Room.DoesNotExist:
            return None

    async def receive(self, text_data):
        data = json.loads(text_data)
        username = data['username']
        message = data['message']
        timestamp = timezone.now().isoformat()
        
        # Save message to DB
        await self.save_message(self.access_code, username, message)
        
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'username': username,
                'message': message,
                'timestamp': timestamp
            }
        )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'username': event['username'],
            'message': event['message'],
            'timestamp': event['timestamp']
        }))
