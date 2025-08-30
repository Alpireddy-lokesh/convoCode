from django.shortcuts import render

def index_view(request):
    """Render the main landing page"""
    return render(request, 'index.html')

def chat_view(request):
    """Render the chat room page"""
    return render(request, 'chat_clean.html')
