from typing import Dict, Any
from tickets.models import Ticket, AnalysisRun, TicketAnalysis
from .state import AgentState
from .llm_service import get_llm, analyze_ticket


def fetch_tickets(state: AgentState) -> Dict[str, Any]:
    """Fetch tickets from database"""
    ticket_ids = state.get('ticket_ids', [])
    
    if ticket_ids:
        tickets = Ticket.objects.filter(id__in=ticket_ids)
    else:
        tickets = Ticket.objects.all()
    
    ticket_data = [
        {
            'id': t.id,
            'title': t.title,
            'description': t.description
        }
        for t in tickets
    ]
    
    return {'tickets': ticket_data}


def analyze_tickets(state: AgentState) -> Dict[str, Any]:
    """Analyze each ticket using LLM or fallback"""
    tickets = state['tickets']
    llm = get_llm()
    
    analyses = []
    for ticket in tickets:
        category, priority, notes = analyze_ticket(
            ticket['title'],
            ticket['description'],
            llm
        )
        
        analyses.append({
            'ticket_id': ticket['id'],
            'category': category,
            'priority': priority,
            'notes': notes
        })
    
    return {'analyses': analyses}


def generate_summary(state: AgentState) -> Dict[str, Any]:
    """Generate overall summary"""
    analyses = state['analyses']
    
    if not analyses:
        return {'summary': 'No tickets analyzed'}
    
    # Count categories and priorities
    categories = {}
    priorities = {}
    
    for analysis in analyses:
        cat = analysis['category']
        pri = analysis['priority']
        categories[cat] = categories.get(cat, 0) + 1
        priorities[pri] = priorities.get(pri, 0) + 1
    
    # Build summary
    total = len(analyses)
    summary_parts = [f"Analyzed {total} ticket(s)."]
    
    if categories:
        cat_str = ', '.join([f"{count} {cat}" for cat, count in categories.items()])
        summary_parts.append(f"Categories: {cat_str}.")
    
    if priorities:
        pri_str = ', '.join([f"{count} {pri}" for pri, count in priorities.items()])
        summary_parts.append(f"Priorities: {pri_str}.")
    
    summary = ' '.join(summary_parts)
    
    return {'summary': summary}


def save_results(state: AgentState) -> Dict[str, Any]:
    """Save analysis results to database"""
    summary = state['summary']
    analyses = state['analyses']
    
    # Create analysis run
    analysis_run = AnalysisRun.objects.create(summary=summary)
    
    # Create ticket analyses
    for analysis in analyses:
        TicketAnalysis.objects.create(
            analysis_run=analysis_run,
            ticket_id=analysis['ticket_id'],
            category=analysis['category'],
            priority=analysis['priority'],
            notes=analysis['notes']
        )
    
    return {'run_id': analysis_run.id}
