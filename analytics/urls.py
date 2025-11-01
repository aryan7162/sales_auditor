from django.urls import path
from . import views

urlpatterns = [
    path('dashboard/', views.dashboard_metrics, name='dashboard-metrics'),
    path('performance/', views.performance_breakdown, name='performance-breakdown'),
]