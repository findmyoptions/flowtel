# Support Ticket Analyst

AI-powered support ticket analysis tool built with Django, LangGraph, React, and PostgreSQL.

## Quick Start

### Prerequisites
- Docker
- Docker Compose

### Running the Application

1. Copy the environment template:
```bash
cp .env.example .env
```

2. Add your OpenAI API key to `.env`:
```
OPENAI_API_KEY=your-actual-key-here
```

3. Start all services:
```bash
docker compose up --build
```

4. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Django Admin: http://localhost:8000/admin

## Configuration

See `.env.example` for all available environment variables.

## API Endpoints

- `POST /api/tickets/` - Create tickets
- `GET /api/tickets/` - List all tickets
- `POST /api/analyze/` - Analyze tickets
- `GET /api/analysis/latest/` - Get latest analysis

## Architecture

### Tech Stack
- **Frontend**: Vite + React + Tailwind CSS
- **Backend**: Django + Django REST Framework
- **Agent**: LangGraph + OpenAI
- **Database**: PostgreSQL

### Project Structure
```
flowtel/
├── flowtel_backend/    # Django backend
├── flowtel_frontend/   # Vite React frontend
└── docker-compose.yml  # Container orchestration
```

## Development Notes

Built as a coding challenge to demonstrate:
- Full-stack development
- LangGraph agent design
- Docker containerization
- Clean code structure

### Time Investment
Approximately 3 hours of focused development.

### Future Improvements
- Error handling and validation
- Unit and integration tests
- User authentication
- Pagination for ticket lists
- Historical analysis runs
- Advanced LLM prompts
- Logging and monitoring
