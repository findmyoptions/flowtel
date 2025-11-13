from django.contrib import admin
from .models import Ticket, AnalysisRun, TicketAnalysis


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ['title', 'created_at']
    search_fields = ['title', 'description']


@admin.register(AnalysisRun)
class AnalysisRunAdmin(admin.ModelAdmin):
    list_display = ['id', 'created_at']
    readonly_fields = ['created_at']


@admin.register(TicketAnalysis)
class TicketAnalysisAdmin(admin.ModelAdmin):
    list_display = ['ticket', 'category', 'priority', 'analysis_run']
    list_filter = ['category', 'priority']
