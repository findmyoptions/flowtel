from django.db import models


class Ticket(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class AnalysisRun(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    summary = models.TextField(blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Analysis {self.id} - {self.created_at}"


class TicketAnalysis(models.Model):
    analysis_run = models.ForeignKey(
        AnalysisRun,
        on_delete=models.CASCADE,
        related_name='ticket_analyses'
    )
    ticket = models.ForeignKey(
        Ticket,
        on_delete=models.CASCADE,
        related_name='analyses'
    )
    category = models.CharField(max_length=100)
    priority = models.CharField(max_length=50)
    notes = models.TextField(blank=True)

    class Meta:
        verbose_name_plural = 'Ticket analyses'

    def __str__(self):
        return f"{self.ticket.title} - {self.category}"
