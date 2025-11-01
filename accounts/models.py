from django.contrib.auth import get_user_model
from django.db import models


class UserProfile(models.Model):
    user = models.OneToOneField(get_user_model(), on_delete=models.CASCADE, related_name='profile')
    organization = models.CharField(max_length=255, blank=True)
    role = models.CharField(max_length=128, blank=True)
    timezone = models.CharField(max_length=64, default='UTC')

    def __str__(self):
        return f"{self.user.username} profile"
