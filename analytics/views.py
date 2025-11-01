from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db.models import Count, Avg, F
from django.utils import timezone
from datetime import timedelta
from calls.models import CallRecording, CallAnalysis

@api_view(['GET'])
def dashboard_metrics(request):
    """Get overall dashboard metrics"""
    user = request.user
    time_filter = request.GET.get('time_filter', 'week')
    
    # Calculate date range
    if time_filter == 'day':
        start_date = timezone.now() - timedelta(days=1)
    elif time_filter == 'week':
        start_date = timezone.now() - timedelta(weeks=1)
    elif time_filter == 'month':
        start_date = timezone.now() - timedelta(days=30)
    else:
        start_date = timezone.now() - timedelta(weeks=1)
    
    # Basic metrics
    total_calls = CallRecording.objects.filter(user=user, created_at__gte=start_date).count()
    analyzed_calls = CallRecording.objects.filter(
        user=user, 
        status='analyzed',
        created_at__gte=start_date
    ).count()
    
    # Average scores
    avg_scores = CallAnalysis.objects.filter(
        recording__user=user,
        recording__created_at__gte=start_date
    ).aggregate(
        avg_overall=Avg('overall_score'),
        avg_communication=Avg('communication_skills'),
        avg_product=Avg('product_knowledge')
    )
    
    # Call trends
    call_trends = get_call_trends(user, start_date)
    
    return Response({
        'total_calls': total_calls,
        'analyzed_calls': analyzed_calls,
        'analysis_rate': (analyzed_calls / total_calls * 100) if total_calls > 0 else 0,
        'average_scores': avg_scores,
        'call_trends': call_trends,
    })

@api_view(['GET'])
def performance_breakdown(request):
    """Get detailed performance breakdown"""
    user = request.user
    
    scores = CallAnalysis.objects.filter(recording__user=user).aggregate(
        overall=Avg('overall_score'),
        communication=Avg('communication_skills'),
        product=Avg('product_knowledge'),
        engagement=Avg('customer_engagement'),
        objection=Avg('objection_handling')
    )
    
    # Common strengths and improvements
    common_strengths = ["Product Knowledge", "Professional Tone", "Clear Communication"]
    common_improvements = ["Objection Handling", "Active Listening", "Upselling"]
    
    return Response({
        'scores': scores,
        'common_strengths': common_strengths,
        'common_improvements': common_improvements,
    })

def get_call_trends(user, start_date):
    """Get call volume trends over time"""
    trends = []
    current_date = start_date
    today = timezone.now()
    
    while current_date <= today:
        next_date = current_date + timedelta(days=1)
        call_count = CallRecording.objects.filter(
            user=user,
            created_at__gte=current_date,
            created_at__lt=next_date
        ).count()
        
        trends.append({
            'date': current_date.strftime('%Y-%m-%d'),
            'calls': call_count
        })
        
        current_date = next_date
    
    return trends