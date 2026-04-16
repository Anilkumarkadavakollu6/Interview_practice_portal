from rest_framework import serializers
from .models import Role, Question, InterviewSession, Answer


class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Role
        fields = ['id', 'name', 'title', 'difficulty', 'color', 'icon']


class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Question
        fields = ['id', 'text', 'category', 'order']


class AnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Answer
        fields = [
            'id', 'answer_type', 'transcript', 'text_answer',
            'technical_score', 'communication_score', 'overall_score',
            'strengths', 'improvements', 'model_answer',
            'soft_skills_feedback', 'verdict',
        ]


class InterviewSessionSerializer(serializers.ModelSerializer):
    answers = AnswerSerializer(many=True, read_only=True)

    class Meta:
        model  = InterviewSession
        fields = ['id', 'role_id', 'status', 'overall_score', 'created_at', 'completed_at', 'answers']


class MediaUploadSerializer(serializers.Serializer):
    session_id  = serializers.CharField()
    question_id = serializers.IntegerField()
    answer_type = serializers.ChoiceField(choices=['audio', 'text', 'both'], default='audio')