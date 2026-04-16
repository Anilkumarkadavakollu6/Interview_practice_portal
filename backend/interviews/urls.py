from django.urls import path
from .views import (
    RoleListView,
    QuestionsForRoleView,
    CreateSessionView,
    SessionDetailView,
    MediaUploadView,
    ReportCardView,
    CodeExecutionView,
)

urlpatterns = [
    path('roles/',                          RoleListView.as_view(),        name='roles'),
    path('questions/<int:role_id>/',        QuestionsForRoleView.as_view(), name='questions'),
    path('sessions/',                       CreateSessionView.as_view(),    name='create_session'),
    path('sessions/<uuid:session_id>/',     SessionDetailView.as_view(),    name='session_detail'),
    path('upload/',                         MediaUploadView.as_view(),      name='upload'),
    path('report/<uuid:session_id>/',       ReportCardView.as_view(),       name='report'),
    path('execute/',                        CodeExecutionView.as_view(),    name='execute'),
]