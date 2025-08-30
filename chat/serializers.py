from rest_framework import serializers
from .models import Room, Message

class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = ['id', 'name', 'access_code', 'created_at']
        read_only_fields = ['id', 'access_code', 'created_at']

class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ['id', 'room', 'username', 'content', 'timestamp']
        read_only_fields = ['id', 'timestamp']
