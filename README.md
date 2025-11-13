# Support Ticket Analyst

A full-stack AI-powered support ticket analysis tool built with Django, LangGraph, React, and PostgreSQL.

## 🚀 Quickstart

### Prerequisites
- Docker and Docker Compose installed
- OpenAI API key (optional - will use GPT-4 for analysis)

### Running the Application

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd flowtel
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env and add your OpenAI API key
   ```

3. **Start all services**
   ```bash
   docker compose up --build
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - PostgreSQL: localhost:5432

The application will automatically:
- Create the PostgreSQL database
- Run Django migrations
- Start the backend API server
- Start the frontend development server

## 🎯 How to Use

1. **Create Tickets**: Fill out the form with a title and description, click "Add Ticket"
2. **View Tickets**: All tickets appear in the list below the form
3. **Analyze Tickets**: 
   - Click on tickets to select specific ones (optional)
   - Click "Analyze All Tickets" or "Analyze Selected Tickets"
   - Wait for the AI analysis to complete
4. **View Results**: See the AI-generated summary, category, and priority for each ticket

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the project root with the following variables:

```env
# PostgreSQL Configuration
POSTGRES_DB=flowtel_db
POSTGRES_USER=flowtel_user
POSTGRES_PASSWORD=your_secure_password

# Django Configuration
DJANGO_SECRET_KEY=your-secret-key-here
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1,backend

# Database URL
DATABASE_URL=postgresql://flowtel_user:your_secure_password@db:5432/flowtel_db

# OpenAI API Key
OPENAI_API_KEY=sk-your-openai-api-key-here
```

### LLM Configuration

This application uses OpenAI's GPT-4 via LangGraph for ticket analysis. The agent:
- Categorizes tickets (bug, billing, feature request, other)
- Assigns priority levels (high, medium, low)
- Provides reasoning for each classification

If no API key is provided, the analysis endpoint will fail. For testing without an API key, you could modify `flowtel_backend/analyzer/graph/llm_service.py` to return stubbed responses.

## 📡 API Overview

### Endpoints

#### `POST /api/tickets/create/`
Create one or more tickets.

**Request:**
```json
[
  {
    "title": "Login not working",
    "description": "Users cannot log in with correct credentials"
  }
]
```

**Response:** `201 Created`
```json
[
  {
    "id": 1,
    "title": "Login not working",
    "description": "Users cannot log in with correct credentials",
    "created_at": "2025-11-13T16:00:00Z"
  }
]
```

#### `GET /api/tickets/`
List all tickets.

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "title": "Login not working",
    "description": "Users cannot log in with correct credentials",
    "created_at": "2025-11-13T16:00:00Z"
  }
]
```

#### `DELETE /api/tickets/delete-all/`
Delete all tickets and cleanup related analyses.

**Response:** `200 OK`
```json
{
  "message": "Deleted 5 ticket(s)"
}
```

#### `POST /api/analyze/`
Trigger AI analysis on tickets.

**Request (Optional):**
```json
{
  "ticketIds": [1, 2, 3]
}
```
If `ticketIds` is omitted, analyzes all tickets.

**Response:** `200 OK`
```json
{
  "message": "Analysis complete",
  "runId": 1,
  "ticketsAnalyzed": 3
}
```

#### `GET /api/analysis/latest/`
Get the most recent analysis results.

**Response:** `200 OK`
```json
{
  "id": 1,
  "created_at": "2025-11-13T16:05:00Z",
  "summary": "Analyzed 3 ticket(s). Categories: 1 bug, 1 billing, 1 other. Priorities: 1 high, 2 medium.",
  "ticket_analyses": [
    {
      "id": 1,
      "ticket": {
        "id": 1,
        "title": "Login not working",
        "description": "Users cannot log in with correct credentials"
      },
      "category": "bug",
      "priority": "high",
      "notes": "Critical authentication issue affecting multiple users"
    }
  ]
}
```

## 🏗️ Architecture

### Tech Stack

**Backend:**
- **Django + Django REST Framework**: Robust web framework with excellent ORM
- **LangGraph**: Orchestrates the AI agent workflow with clear state management
- **LangChain + OpenAI**: LLM integration for ticket analysis
- **PostgreSQL**: Reliable relational database with strong FK constraints

**Frontend:**
- **Vite + React**: Fast development with modern React tooling
- **Tailwind CSS v4**: Utility-first styling with the latest version
- **Fetch API**: Simple HTTP client for API calls

**Infrastructure:**
- **Docker + Docker Compose**: Reproducible development and deployment
- **PostgreSQL 15**: Database service with health checks

### Directory Structure

```
flowtel/
├── flowtel_backend/          # Django backend
│   ├── config/               # Django project settings
│   ├── tickets/              # Ticket models, serializers, views
│   ├── analyzer/             # LangGraph agent logic
│   │   └── graph/            # Graph nodes, workflow, state
│   ├── manage.py
│   └── requirements.txt
├── flowtel_frontend/         # React frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── App.jsx           # Main app component
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml        # Multi-service orchestration
├── .env.example              # Environment variable template
└── README.md
```

### LangGraph Agent Design

The analysis workflow is implemented as a state graph with three nodes:

1. **Load Tickets Node** (`load_tickets`)
   - Queries PostgreSQL for tickets to analyze
   - Populates state with ticket data

2. **Analyze Tickets Node** (`analyze_tickets`)
   - Iterates through tickets
   - Calls OpenAI GPT-4 for each ticket
   - Extracts category, priority, and reasoning
   - Updates state with analysis results

3. **Save Results Node** (`save_results`)
   - Creates `AnalysisRun` record with summary
   - Creates `TicketAnalysis` records for each ticket
   - Returns final state with run ID

**State Flow:**
```
START → load_tickets → analyze_tickets → save_results → END
```

The graph uses a `TypedDict` for state management, ensuring type safety and clear data flow between nodes.

### Database Schema

```sql
-- Stores individual support tickets
tickets (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255),
  description TEXT,
  created_at TIMESTAMP
)

-- Stores analysis run metadata
analysis_runs (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMP,
  summary TEXT
)

-- Links tickets to analysis runs with results
ticket_analyses (
  id SERIAL PRIMARY KEY,
  analysis_run_id INTEGER REFERENCES analysis_runs(id) ON DELETE CASCADE,
  ticket_id INTEGER REFERENCES tickets(id) ON DELETE CASCADE,
  category VARCHAR(100),
  priority VARCHAR(50),
  notes TEXT
)
```

Foreign key constraints ensure referential integrity. Cascade deletes clean up orphaned records automatically.

## 🔄 Development Workflow

### Making Changes

**Backend changes:**
```bash
# Backend auto-reloads via Django runserver
docker compose restart backend
```

**Frontend changes:**
```bash
# Frontend auto-reloads via Vite HMR
# No restart needed
```

**Database schema changes:**
```bash
# Create migrations
docker compose exec backend python manage.py makemigrations

# Apply migrations
docker compose exec backend python manage.py migrate
```

### Viewing Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f db
```

### Stopping Services

```bash
# Stop all services
docker compose down

# Stop and remove volumes (deletes database data)
docker compose down -v
```

## ⚖️ Tradeoffs & Design Decisions

Given the ~3 hour time constraint, I made these pragmatic choices:

### What I Prioritized:
- ✅ **Complete feature set**: All required endpoints and UI flows work
- ✅ **Clean architecture**: Clear separation of concerns (DB, API, Agent, UI)
- ✅ **Real LangGraph implementation**: Not just stubbed - actual state graph with LLM
- ✅ **Docker-first**: Everything reproducible via `docker compose up`
- ✅ **Incremental commits**: Meaningful commit history showing progression

### Shortcuts Taken:
- **No authentication**: Anyone can access and modify tickets
- **Limited error handling**: API errors could be more graceful
- **No input validation**: Form inputs aren't thoroughly validated
- **No pagination**: All tickets loaded at once (fine for small datasets)
- **Basic styling**: Functional but could be more polished
- **No tests**: No unit or integration tests
- **Synchronous analysis**: Analysis blocks the request (could be async with Celery)
- **Single LLM prompt**: Could use more sophisticated prompting or tools
- **No caching**: Repeated analyses re-process tickets

## 🚀 Future Improvements

With more time, I would add:

### Immediate (1-2 hours):
- [ ] Comprehensive error handling and user feedback
- [ ] Input validation and sanitization
- [ ] Loading states and better UX feedback
- [ ] Unit tests for critical functions
- [ ] API integration tests

### Short-term (3-5 hours):
- [ ] Async task processing with Celery/Redis
- [ ] Pagination for ticket lists
- [ ] Search and filter tickets
- [ ] Delete individual tickets
- [ ] View historical analysis runs
- [ ] Export results to CSV/JSON

### Long-term (1+ weeks):
- [ ] User authentication and multi-tenancy
- [ ] More sophisticated LangGraph workflows (multi-agent, tool use)
- [ ] Real-time updates via WebSockets
- [ ] Analytics dashboard (trends, common categories)
- [ ] Ticket assignment and routing
- [ ] Email notifications
- [ ] Production deployment (Kubernetes, managed DB)
- [ ] Monitoring and logging (Sentry, DataDog)
- [ ] Performance optimization (query optimization, caching)

## 📊 Time Estimate

**Total time spent:** ~3.5 hours

Breakdown:
- Project setup & Docker: 30 min
- Backend models & API: 45 min
- LangGraph agent: 1 hour
- Frontend components: 1 hour
- Integration & debugging: 45 min
- Documentation: 30 min

## 📝 Notes

- Tailwind CSS v4 was used, which has breaking changes from v3 (different PostCSS plugin)
- The LangGraph workflow is deliberately simple but demonstrates the core concepts
- Django migrations run automatically on container startup via the entrypoint
- The frontend volume mount enables hot-reloading during development

## 🙋 Questions?

If you have questions about the implementation or want to discuss design decisions, feel free to reach out!
