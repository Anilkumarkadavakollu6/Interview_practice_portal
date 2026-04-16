from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
import json
import random

@api_view(['POST'])
def signup_user(request):
    data = request.data
    if isinstance(data, str):
        data = json.loads(data)

    full_name = data.get('name')
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    
    if User.objects.filter(username=username).exists():
        return Response({"error": "Username already taken"}, status=status.HTTP_400_BAD_REQUEST)
    
    if User.objects.filter(email=email).exists():
        return Response({"error": "Email already registered"}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=full_name
        )
        return Response({"message": "User created!", "name": user.first_name}, status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def login_user(request):
    data = request.data
    if isinstance(data, str):
        data = json.loads(data)

    identifier = data.get('email')  # This is the value from the Email input field
    password = data.get('password')
    
    # 1. Try to find the user by email first to get their actual username
    try:
        user_obj = User.objects.get(email=identifier)
        actual_username = user_obj.username
    except User.DoesNotExist:
        # If email doesn't exist, maybe they typed their username in the email field
        actual_username = identifier

    # 2. Authenticate using the username (or the identifier if email wasn't found)
    user = authenticate(username=actual_username, password=password)
    
    if user is not None:
        return Response({
            "message": "Login successful",
            "name": user.first_name 
        }, status=status.HTTP_200_OK)
    
    return Response({"error": "Invalid email/username or password"}, status=status.HTTP_401_UNAUTHORIZED)



@api_view(['POST'])
def forgot_password_otp(request):
    email = request.data.get('email')
    
    # 1. Check if user exists
    if not User.objects.filter(email=email).exists():
        return Response({"error": "No account found with this email"}, status=status.HTTP_404_NOT_FOUND)
    
    # 2. Generate a random 6-digit OTP
    otp = random.randint(100000, 999999)
    
    # 3. Simulate sending an email by printing to terminal
    print(f"\n{'='*20}")
    print(f"FORGOT PASSWORD OTP FOR {email}: {otp}")
    print(f"{'='*20}\n")
    
    # Note: In a real app, you would save this OTP in a database or cache
    return Response({"message": "OTP sent to terminal (check your console!)"}, status=status.HTTP_200_OK)