from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from tickets.models import AnalysisRun
from tickets.serializers import AnalysisRunSerializer
from .graph import run_analysis


@api_view(['POST'])
def analyze(request):
    """Trigger analysis on specified tickets or all tickets"""
    ticket_ids = request.data.get('ticketIds', None)
    
    try:
        # Run LangGraph analysis workflow
        result = run_analysis(ticket_ids)
        
        # Fetch the created analysis run
        run_id = result.get('run_id')
        if not run_id:
            return Response(
                {'error': 'Analysis failed to create run'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
        analysis_run = AnalysisRun.objects.prefetch_related(
            'ticket_analyses__ticket'
        ).get(id=run_id)
        
        serializer = AnalysisRunSerializer(analysis_run)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
