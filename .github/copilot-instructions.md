<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Django Real-Time Chat Application

This workspace contains a Django backend for a real-time chat application with the following features:

## Project Structure
- Django 5.2.5 with SQLite database
- Django REST Framework for API endpoints
- Django Channels for WebSocket support
- Redis channel layer support (optional)

## Key Components
- **Models**: Room and Message models in `chat/models.py`
- **API**: REST endpoints for room management in `chat/views.py`
- **WebSocket**: Real-time chat consumer in `chat/consumers.py`
- **Admin**: Django admin interface for managing rooms and messages

## Development Guidelines
- Use Django best practices for model design and API development
- Follow DRF conventions for serializers and views
- Implement proper error handling for WebSocket connections
- Use async/await patterns for Channel consumers
- Maintain database integrity with proper foreign key relationships

## Testing
- Use `test_api.py` for API endpoint testing
- Use `test_chat.html` for WebSocket functionality testing
- Run Django tests with `python manage.py test`

## Deployment Notes
- Configure Redis for production channel layers
- Use proper ASGI server (Daphne/Uvicorn) for production
- Set DEBUG=False and configure SECRET_KEY for production
- Consider using PostgreSQL for production database

## Quick Commands
- Start server: `python manage.py runserver`
- Create migrations: `python manage.py makemigrations`
- Apply migrations: `python manage.py migrate`
- Create superuser: `python manage.py createsuperuser`
- Run tests: `python manage.py test`
