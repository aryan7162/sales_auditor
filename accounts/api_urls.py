from django.urls import path
from .views import LoginAPIView, LogoutAPIView, RegisterAPIView, SessionTokenView, TokenRefreshAPIView, ProfileView

app_name = 'accounts'

urlpatterns = [
    path('register/', RegisterAPIView.as_view(), name='register'),
    path('login/', LoginAPIView.as_view(), name='login'),
    path('logout/', LogoutAPIView.as_view(), name='logout'),
    path('token/refresh/', TokenRefreshAPIView.as_view(), name='token-refresh'),
    path('session-token/', SessionTokenView.as_view(), name='session-token'),
    path('profile/', ProfileView.as_view(), name='profile'),
]