

# Create your models here.
import uuid
from django.db import models
from django.contrib.auth.models import User


class Role(models.Model):
    """
    Matches the frontend ROLES array exactly by id.
    id=1 → Full Stack Developer, id=2 → Data Scientist, etc.
    """
    id         = models.IntegerField(primary_key=True)
    name       = models.CharField(max_length=120)   # used in views as role.name
    title      = models.CharField(max_length=120)   # alias, same value — frontend uses both
    difficulty = models.CharField(max_length=30)
    color      = models.CharField(max_length=10, default='#00D4FF')
    icon       = models.CharField(max_length=10, default='◉')

    def save(self, *args, **kwargs):
        # Keep name and title in sync so both fields always work
        if self.title and not self.name:
            self.name = self.title
        if self.name and not self.title:
            self.title = self.name
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class Question(models.Model):
    CATEGORY_CHOICES = [
        ('behavioral',    'Behavioral'),
        ('technical',     'Technical'),
        ('system_design', 'System Design'),
    ]

    role     = models.ForeignKey(Role, on_delete=models.CASCADE, related_name='questions')
    text     = models.TextField()
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES)
    order    = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f'[{self.role.title}] {self.text[:60]}'


class InterviewSession(models.Model):
    STATUS_CHOICES = [
        ('active',     'Active'),
        ('completed',  'Completed'),
        ('abandoned',  'Abandoned'),
    ]

    id           = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user         = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    role         = models.ForeignKey(Role, on_delete=models.SET_NULL, null=True)
    status       = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    overall_score = models.FloatField(null=True, blank=True)
    report_data  = models.JSONField(null=True, blank=True)
    created_at   = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f'Session {self.id} — {self.role}'


class Answer(models.Model):
    ANSWER_TYPE_CHOICES = [
        ('audio', 'Audio'),
        ('text',  'Text'),
        ('both',  'Both'),
    ]

    session              = models.ForeignKey(InterviewSession, on_delete=models.CASCADE, related_name='answers')
    question             = models.ForeignKey(Question, on_delete=models.CASCADE)
    answer_type          = models.CharField(max_length=10, choices=ANSWER_TYPE_CHOICES, default='audio')
    audio_file           = models.FileField(upload_to='answers/audio/', null=True, blank=True)
    transcript           = models.TextField(blank=True)
    text_answer          = models.TextField(blank=True)

    # AI scores
    technical_score      = models.FloatField(null=True, blank=True)
    communication_score  = models.FloatField(null=True, blank=True)
    overall_score        = models.FloatField(null=True, blank=True)

    # AI feedback
    strengths            = models.JSONField(default=list)
    improvements         = models.JSONField(default=list)
    model_answer         = models.TextField(blank=True)
    soft_skills_feedback = models.TextField(blank=True)
    verdict              = models.CharField(max_length=20, blank=True)
    raw_evaluation       = models.JSONField(null=True, blank=True)

    created_at           = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Answer Q{self.question_id} in {self.session_id}'