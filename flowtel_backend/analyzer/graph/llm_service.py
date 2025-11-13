import os
from langchain_openai import ChatOpenAI


def get_llm():
    """Get configured LLM instance"""
    api_key = os.getenv('OPENAI_API_KEY')
    if not api_key or api_key == 'sk-placeholder':
        return None
    
    return ChatOpenAI(
        model="gpt-4o-mini",
        temperature=0.7,
        api_key=api_key
    )


def analyze_ticket(title: str, description: str, llm=None):
    """Analyze a single ticket using LLM or fallback logic"""
    
    if llm:
        try:
            prompt = f"""Analyze this support ticket and provide:
1. Category (one of: billing, bug, feature request, other)
2. Priority (one of: low, medium, high)
3. Brief explanation

Ticket Title: {title}
Ticket Description: {description}

Respond in format:
Category: <category>
Priority: <priority>
Notes: <explanation>"""
            
            response = llm.invoke(prompt)
            content = response.content
            
            # Parse response
            lines = content.strip().split('\n')
            category = 'other'
            priority = 'medium'
            notes = ''
            
            for line in lines:
                if line.startswith('Category:'):
                    category = line.split(':', 1)[1].strip().lower()
                elif line.startswith('Priority:'):
                    priority = line.split(':', 1)[1].strip().lower()
                elif line.startswith('Notes:'):
                    notes = line.split(':', 1)[1].strip()
            
            return category, priority, notes
        except Exception as e:
            print(f"LLM error: {e}, falling back to keyword analysis")
    
    # Fallback: keyword-based analysis
    text = f"{title} {description}".lower()
    
    # Determine category
    if any(word in text for word in ['bug', 'error', 'crash', 'broken', 'issue', 'fix']):
        category = 'bug'
    elif any(word in text for word in ['bill', 'payment', 'charge', 'invoice', 'subscription']):
        category = 'billing'
    elif any(word in text for word in ['feature', 'request', 'add', 'enhancement', 'improve']):
        category = 'feature request'
    else:
        category = 'other'
    
    # Determine priority
    if any(word in text for word in ['urgent', 'critical', 'asap', 'immediately', 'down']):
        priority = 'high'
    elif any(word in text for word in ['soon', 'important', 'needed']):
        priority = 'medium'
    else:
        priority = 'low'
    
    notes = f"Automatically categorized based on keywords"
    
    return category, priority, notes
