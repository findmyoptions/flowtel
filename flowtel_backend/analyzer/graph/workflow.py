from langgraph.graph import StateGraph, END
from .state import AgentState
from .nodes import (
    fetch_tickets,
    analyze_tickets,
    generate_summary,
    save_results
)


def create_workflow():
    """Create and compile the LangGraph workflow"""
    
    # Create graph
    workflow = StateGraph(AgentState)
    
    # Add nodes
    workflow.add_node("fetch", fetch_tickets)
    workflow.add_node("analyze", analyze_tickets)
    workflow.add_node("summarize", generate_summary)
    workflow.add_node("save", save_results)
    
    # Add edges
    workflow.set_entry_point("fetch")
    workflow.add_edge("fetch", "analyze")
    workflow.add_edge("analyze", "summarize")
    workflow.add_edge("summarize", "save")
    workflow.add_edge("save", END)
    
    # Compile
    return workflow.compile()


# Create compiled graph instance
graph = create_workflow()


def run_analysis(ticket_ids=None):
    """Execute the analysis workflow"""
    initial_state = {
        'ticket_ids': ticket_ids or [],
        'tickets': [],
        'run_id': None,
        'analyses': [],
        'summary': ''
    }
    
    result = graph.invoke(initial_state)
    return result
