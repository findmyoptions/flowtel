from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Ticket, AnalysisRun
from .serializers import TicketSerializer, AnalysisRunSerializer


@api_view(['POST'])
def create_tickets(request):
    """Bulk create tickets from array"""
    tickets_data = request.data
    
    if not isinstance(tickets_data, list):
        return Response(
            {'error': 'Expected array of tickets'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    serializer = TicketSerializer(data=tickets_data, many=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def list_tickets(request):
    """Get all tickets"""
    tickets = Ticket.objects.all()
    serializer = TicketSerializer(tickets, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def latest_analysis(request):
    """Get the most recent analysis run with results"""
    analysis = AnalysisRun.objects.prefetch_related(
        'ticket_analyses__ticket'
    ).first()
    
    if not analysis:
        return Response(
            {'message': 'No analysis runs yet'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    serializer = AnalysisRunSerializer(analysis)
    return Response(serializer.data)


@api_view(['DELETE'])
def delete_all_tickets(request):
    """Delete all tickets and cleanup orphaned analysis runs"""
    count = Ticket.objects.count()
    Ticket.objects.all().delete()
    
    # Clean up analysis runs with no ticket analyses
    AnalysisRun.objects.filter(ticket_analyses__isnull=True).delete()
    
    return Response(
        {'message': f'Deleted {count} ticket(s)'},
        status=status.HTTP_200_OK
    )
