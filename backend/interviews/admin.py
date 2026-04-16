from django.contrib import admin
from .models import Role, Question, InterviewSession, Answer


@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ['id', 'title', 'difficulty']
    ordering     = ['id']


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display  = ['id', 'role', 'category', 'order', 'text']
    list_filter   = ['role', 'category']
    ordering      = ['role', 'order']
    search_fields = ['text']


@admin.register(InterviewSession)
class SessionAdmin(admin.ModelAdmin):
    list_display = ['id', 'role', 'status', 'overall_score', 'created_at']
    list_filter  = ['status']


@admin.register(Answer)
class AnswerAdmin(admin.ModelAdmin):
    list_display = ['id', 'session', 'question', 'answer_type', 'overall_score', 'verdict']
    list_filter  = ['verdict', 'answer_type']