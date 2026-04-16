from django.urls import path
# Make sure 'forgot_password_otp' is added to this import line:
from .views import signup_user, login_user, forgot_password_otp 

urlpatterns = [
    path('api/signup/', signup_user, name='signup'),
    path('api/login/', login_user, name='login'),
    path('api/forgot-password/', forgot_password_otp, name='forgot_password'),
]