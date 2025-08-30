from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import User
from django.utils.html import format_html
from django.urls import reverse
from django.db.models import Count
from .models import Room, Message

# Enhance User Admin
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'first_name', 'last_name', 'is_staff', 'is_active', 'date_joined']
    list_filter = ['is_staff', 'is_superuser', 'is_active', 'date_joined']
    search_fields = ['username', 'email', 'first_name', 'last_name']
    ordering = ['-date_joined']
    
    fieldsets = UserAdmin.fieldsets + (
        ('Chat Activity', {
            'fields': ('last_login',)
        }),
    )

# Unregister the default User admin and register our custom one
admin.site.unregister(User)
admin.site.register(User, CustomUserAdmin)

@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ['name', 'access_code', 'created_at', 'message_count', 'room_status', 'view_messages']
    list_filter = ['created_at']
    search_fields = ['name', 'access_code']
    readonly_fields = ['access_code', 'created_at', 'message_count_display']
    ordering = ['-created_at']
    
    def message_count(self, obj):
        count = obj.message_set.count()
        if count > 0:
            url = reverse('admin:chat_message_changelist') + f'?room__id__exact={obj.id}'
            return format_html('<a href="{}">{} messages</a>', url, count)
        return '0 messages'
    message_count.short_description = 'Messages'
    
    def room_status(self, obj):
        count = obj.message_set.count()
        if count > 10:
            return format_html('<span style="color: green;">🟢 Very Active</span>')
        elif count > 5:
            return format_html('<span style="color: orange;">🟡 Active</span>')
        elif count > 0:
            return format_html('<span style="color: blue;">🔵 New Activity</span>')
        else:
            return format_html('<span style="color: gray;">⚪ No Activity</span>')
    room_status.short_description = 'Status'
    
    def view_messages(self, obj):
        url = reverse('admin:chat_message_changelist') + f'?room__id__exact={obj.id}'
        return format_html('<a href="{}" class="button">View Messages</a>', url)
    view_messages.short_description = 'Actions'
    
    def message_count_display(self, obj):
        return obj.message_set.count()
    message_count_display.short_description = 'Total Messages'
    
    actions = ['delete_selected_rooms']
    
    def delete_selected_rooms(self, request, queryset):
        count = queryset.count()
        queryset.delete()
        self.message_user(request, f'Successfully deleted {count} rooms and all their messages.')
    delete_selected_rooms.short_description = 'Delete selected rooms and their messages'

@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ['username', 'room_link', 'content_preview', 'timestamp', 'message_length']
    list_filter = ['room', 'timestamp']
    search_fields = ['username', 'content', 'room__name']
    readonly_fields = ['timestamp', 'message_length_display']
    ordering = ['-timestamp']
    list_per_page = 50
    
    def room_link(self, obj):
        url = reverse('admin:chat_room_change', args=[obj.room.id])
        return format_html('<a href="{}">{}</a>', url, obj.room.name)
    room_link.short_description = 'Room'
    
    def content_preview(self, obj):
        if len(obj.content) > 50:
            return obj.content[:50] + '...'
        return obj.content
    content_preview.short_description = 'Message Content'
    
    def message_length(self, obj):
        length = len(obj.content)
        if length > 100:
            return format_html('<span style="color: red;">{} chars (Long)</span>', length)
        elif length > 50:
            return format_html('<span style="color: orange;">{} chars (Medium)</span>', length)
        else:
            return format_html('<span style="color: green;">{} chars (Short)</span>', length)
    message_length.short_description = 'Length'
    
    def message_length_display(self, obj):
        return f'{len(obj.content)} characters'
    message_length_display.short_description = 'Message Length'
    
    actions = ['delete_selected_messages']
    
    def delete_selected_messages(self, request, queryset):
        count = queryset.count()
        queryset.delete()
        self.message_user(request, f'Successfully deleted {count} messages.')
    delete_selected_messages.short_description = 'Delete selected messages'

# Customize admin site headers
admin.site.site_header = 'ConvoCode Admin Panel'
admin.site.site_title = 'ConvoCode Admin'
admin.site.index_title = '👋 Welcome to ConvoCode Administration'
