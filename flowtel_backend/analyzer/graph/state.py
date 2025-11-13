from typing import TypedDict, List, Optional


class TicketData(TypedDict):
    id: int
    title: str
    description: str


class TicketAnalysisResult(TypedDict):
    ticket_id: int
    category: str
    priority: str
    notes: str


class AgentState(TypedDict):
    ticket_ids: List[int]
    tickets: List[TicketData]
    run_id: Optional[int]
    analyses: List[TicketAnalysisResult]
    summary: str
