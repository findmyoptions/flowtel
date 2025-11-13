from rest_framework import serializers
from .models import Ticket, AnalysisRun, TicketAnalysis


class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ['id', 'title', 'description', 'created_at']
        read_only_fields = ['id', 'created_at']


class TicketAnalysisSerializer(serializers.ModelSerializer):
    ticket = TicketSerializer(read_only=True)
    
    class Meta:
        model = TicketAnalysis
        fields = ['id', 'ticket', 'category', 'priority', 'notes']


class AnalysisRunSerializer(serializers.ModelSerializer):
    ticket_analyses = TicketAnalysisSerializer(many=True, read_only=True)
    
    class Meta:
        model = AnalysisRun
        fields = ['id', 'created_at', 'summary', 'ticket_analyses']
        read_only_fields = ['id', 'created_at']
