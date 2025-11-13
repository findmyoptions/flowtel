from django.urls import path
from . import views

urlpatterns = [
    path('tickets/', views.list_tickets, name='list_tickets'),
    path('tickets/create/', views.create_tickets, name='create_tickets'),
    path('tickets/delete-all/', views.delete_all_tickets, name='delete_all_tickets'),
    path('analysis/latest/', views.latest_analysis, name='latest_analysis'),
]
