from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from chat import views
from chat.template_views import index_view, chat_view
from rest_framework.routers import DefaultRouter

urlpatterns = [
    path('admin/', admin.site.urls),
    # Template views
    path('', index_view, name='index'),
    path('chat/', chat_view, name='chat'),
    # API endpoints
    path('api/rooms/', views.CreateRoomView.as_view(), name='create-room'),
    path('api/rooms/join/', views.JoinRoomView.as_view(), name='join-room'),
    path('api/rooms/available/', views.AvailableRoomsView.as_view(), name='available-rooms'),
    path('api/rooms/<str:access_code>/messages/', views.RoomMessagesView.as_view(), name='room-messages'),
]

# Serve static files during development
if settings.DEBUG:
    # Only serve custom static files from STATICFILES_DIRS
    # WhiteNoise will handle the rest including admin files
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATICFILES_DIRS[0])
    # Also serve admin static files
    from django.contrib.staticfiles import views
    urlpatterns += [
        path('static/<path:path>', views.serve),
    ]
