from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from .models import Room, Message
from .serializers import RoomSerializer, MessageSerializer

@method_decorator(csrf_exempt, name='dispatch')
class CreateRoomView(APIView):
    def post(self, request):
        serializer = RoomSerializer(data=request.data)
        if serializer.is_valid():
            room = serializer.save()
            return Response({'access_code': room.access_code}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@method_decorator(csrf_exempt, name='dispatch')
class JoinRoomView(APIView):
    def post(self, request):
        access_code = request.data.get('access_code')
        try:
            room = Room.objects.get(access_code=access_code)
            return Response({'room_id': room.id, 'name': room.name}, status=status.HTTP_200_OK)
        except Room.DoesNotExist:
            return Response({'error': 'Room not found'}, status=status.HTTP_404_NOT_FOUND)

class RoomMessagesView(APIView):
    def get(self, request, access_code):
        try:
            room = Room.objects.get(access_code=access_code)
        except Room.DoesNotExist:
            return Response({'error': 'Room not found'}, status=status.HTTP_404_NOT_FOUND)
        messages = Message.objects.filter(room=room).order_by('timestamp')
        serializer = MessageSerializer(messages, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class AvailableRoomsView(APIView):
    def get(self, request):
        # Get recent rooms (created in last 24 hours) with message counts
        from django.utils import timezone
        from datetime import timedelta
        
        recent_time = timezone.now() - timedelta(hours=24)
        rooms = Room.objects.filter(created_at__gte=recent_time).order_by('-created_at')[:10]
        
        room_data = []
        for room in rooms:
            message_count = Message.objects.filter(room=room).count()
            room_data.append({
                'id': room.id,
                'name': room.name,
                'access_code': room.access_code,
                'created_at': room.created_at,
                'message_count': message_count,
                'is_active': message_count > 0
            })
        
        return Response(room_data, status=status.HTTP_200_OK)
