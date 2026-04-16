"""
Interview Engine — Django REST Framework Views
Fully synced for PDF Report Generation.
"""
import uuid
import random
import logging
from datetime import datetime

from django.core.files.storage import default_storage
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .ai_service import evaluate_answer, generate_report_card, transcribe_audio_grok
from .keyword_evaluator import evaluate_by_keywords
from .models import Answer, InterviewSession, Question, Role
from .serializers import (
    AnswerSerializer,
    InterviewSessionSerializer,
    QuestionSerializer,
    RoleSerializer,
)

logger = logging.getLogger(__name__)

# ── Roles ─────────────────────────────────────────────────────────────────────
class RoleListView(APIView):
    def get(self, request):
        roles = Role.objects.all().order_by("id")
        return Response(RoleSerializer(roles, many=True).data)

# ── Questions ─────────────────────────────────────────────────────────────────
class QuestionsForRoleView(APIView):
    NUM_QUESTIONS = 6

    def get(self, request, role_id):
        role = get_object_or_404(Role, pk=role_id)
        all_questions = list(role.questions.all())

        if len(all_questions) < 3:
            return Response({"error": "Not enough questions."}, status=404)

        technical  = [q for q in all_questions if q.category == "technical"]
        behavioral = [q for q in all_questions if q.category == "behavioral"]
        other      = [q for q in all_questions if q.category not in ("technical", "behavioral")]

        selected  = []
        selected += random.sample(technical,  min(3, len(technical)))
        selected += random.sample(behavioral, min(2, len(behavioral)))
        selected += random.sample(other,      min(1, len(other)))

        remaining = [q for q in all_questions if q not in selected]
        while len(selected) < self.NUM_QUESTIONS and remaining:
            pick = random.choice(remaining)
            selected.append(pick)
            remaining.remove(pick)

        random.shuffle(selected)
        selected = selected[: self.NUM_QUESTIONS]

        return Response({
            "role":      RoleSerializer(role).data,
            "questions": QuestionSerializer(selected, many=True).data,
            "total":     len(selected),
        })

# ── Sessions ──────────────────────────────────────────────────────────────────
class CreateSessionView(APIView):
    def post(self, request):
        role_id = request.data.get("role_id")
        role    = get_object_or_404(Role, pk=role_id)
        session = InterviewSession.objects.create(role=role)
        return Response(InterviewSessionSerializer(session).data, status=201)

class SessionDetailView(APIView):
    def get(self, request, session_id):
        session = get_object_or_404(InterviewSession, pk=session_id)
        return Response(InterviewSessionSerializer(session).data)

    def patch(self, request, session_id):
        session    = get_object_or_404(InterviewSession, pk=session_id)
        new_status = request.data.get("status")
        if new_status in ("completed", "abandoned"):
            session.status = new_status
            if new_status == "completed":
                session.completed_at = datetime.now()
            session.save()
        return Response(InterviewSessionSerializer(session).data)

# ── Upload & Evaluate ─────────────────────────────────────────────────────────
class MediaUploadView(APIView):
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        audio_file         = request.FILES.get("audio")
        session_id         = request.data.get("session_id")
        question_id        = request.data.get("question_id")
        answer_type        = request.data.get("answer_type", "audio")
        text_answer        = request.data.get("text_answer", "").strip()
        browser_transcript = request.data.get("transcript", "").strip()

        if not session_id or not question_id:
            return Response({"error": "session_id and question_id required."}, status=400)

        session  = get_object_or_404(InterviewSession, pk=session_id)
        question = get_object_or_404(Question, pk=question_id)

        file_path = None
        if audio_file:
            ext       = audio_file.name.split(".")[-1] if "." in audio_file.name else "webm"
            filename  = f"answers/{session_id}/{uuid.uuid4()}.{ext}"
            file_path = default_storage.save(filename, audio_file)

        transcript = browser_transcript
        if not transcript and audio_file and answer_type in ("audio", "both"):
            try:
                audio_file.seek(0)
                transcript = transcribe_audio_grok(audio_file)
            except Exception as e:
                logger.warning("Transcription failed: %s", e)
                transcript = ""

        combined_answer = transcript or text_answer
        evaluation      = evaluate_by_keywords(question.text, combined_answer)

        if evaluation is None:
            role_name = session.role.name if session.role else "Software Engineer"
            evaluation = evaluate_answer(
                question_text=question.text,
                transcript=transcript,
                role_name=role_name,
                category=question.category,
                text_answer=text_answer,
            )

        answer = Answer.objects.create(
            session=session,
            question=question,
            answer_type=answer_type,
            audio_file=file_path,
            transcript=transcript,
            text_answer=text_answer,
            technical_score=evaluation.get("technical_score"),
            communication_score=evaluation.get("communication_score"),
            overall_score=evaluation.get("overall_score"),
            strengths=evaluation.get("strengths", []),
            improvements=evaluation.get("improvements", []),
            model_answer=evaluation.get("model_answer", ""),
            soft_skills_feedback=evaluation.get("soft_skills_feedback", ""),
            verdict=evaluation.get("verdict", ""),
            raw_evaluation=evaluation,
        )

        return Response({
            "success":    True,
            "answer_id":  answer.id,
            "transcript": transcript,
            "evaluation": evaluation,
        }, status=201)

# ── Report Card ───────────────────────────────────────────────────────────────
class ReportCardView(APIView):
    def post(self, request, session_id):
        session = get_object_or_404(InterviewSession, pk=session_id)
        answers = session.answers.select_related("question").all()

        if not answers.exists():
            return Response({"error": "No answers found."}, status=400)

        session_data = {
            "role": session.role.name if session.role else "Software Engineer",
            "questions": [
                {
                    "question":    a.question.text,
                    "category":    a.question.category,
                    "transcript":  a.transcript,
                    "text_answer": a.text_answer,
                    "evaluation":  a.raw_evaluation,
                }
                for a in answers
            ],
        }

        try:
            report = generate_report_card(session_data)
        except Exception as e:
            logger.warning("AI Report failed. Using manual fallback.")
            ans_count = answers.count()
            avg_overall = sum(a.overall_score for a in answers if a.overall_score) / ans_count
            avg_tech = sum(a.technical_score for a in answers if a.technical_score) / ans_count
            avg_comm = sum(a.communication_score for a in answers if a.communication_score) / ans_count

            report = {
                "overall_score": round(avg_overall, 1),
                "overall_verdict": "Completed",
                "summary": "AI summary is currently offline. Review your individual question feedback.",
                "top_strengths": ["Completed the interview successfully"],
                "top_improvements": ["Check individual question responses for technical depth feedback"],
                "technical_avg": round(avg_tech, 1),
                "communication_avg": round(avg_comm, 1),
                "recommendation": "Review local feedback."
            }

        session.overall_score = report.get("overall_score")
        session.report_data   = report
        session.status        = "completed"
        session.completed_at  = datetime.now()
        session.save()

        # ENSURE transcript AND text_answer ARE SENT BACK TO REACT
        answers_detail = [
            {
                "question":             a.question.text,
                "category":             a.question.category,
                "transcript":           a.transcript,
                "text_answer":          a.text_answer,
                "technical_score":      a.technical_score,
                "communication_score":  a.communication_score,
                "overall_score":        a.overall_score,
                "strengths":            a.strengths,
                "improvements":         a.improvements,
                "model_answer":         a.model_answer,
                "soft_skills_feedback": a.soft_skills_feedback,
                "verdict":              a.verdict,
            }
            for a in answers
        ]

        return Response({
            "session_id":        str(session_id),
            "role":              session.role.name if session.role else "",
            "report":            report,
            "answers":           answers_detail,
        })

    def get(self, request, session_id):
        session = get_object_or_404(InterviewSession, pk=session_id)
        if not session.report_data:
            return Response({"error": "Report not generated yet."}, status=404)

        answers = session.answers.select_related("question").all()
        answers_detail = [
            {
                "question":             a.question.text,
                "category":             a.question.category,
                "transcript":           a.transcript,
                "text_answer":          a.text_answer,
                "technical_score":      a.technical_score,
                "communication_score":  a.communication_score,
                "overall_score":        a.overall_score,
                "strengths":            a.strengths,
                "improvements":         a.improvements,
                "model_answer":         a.model_answer,
                "soft_skills_feedback": a.soft_skills_feedback,
                "verdict":              a.verdict,
            }
            for a in answers
        ]

        return Response({
            "session_id": str(session_id),
            "role":       session.role.name if session.role else "",
            "report":     session.report_data,
            "answers":    answers_detail,
        })


# ── Code Execution ────────────────────────────────────────────────────────────
class CodeExecutionView(APIView):
    parser_classes    = [JSONParser]
    ALLOWED_LANGUAGES = {"python", "java"}

    def post(self, request):
        from .code_executor import execute_code
        code       = request.data.get("code", "").strip()
        language   = request.data.get("language", "python").lower()
        test_cases = request.data.get("test_cases", [])

        if not code: return Response({"error": "No code."}, status=400)
        if language not in self.ALLOWED_LANGUAGES: return Response({"error": "Bad lang."}, status=400)

        result = execute_code(code, language, test_cases)
        return Response({
            "language":     language,
            "success":      result.get("success", False),
            "output":       result.get("output", ""),
            "error":        result.get("error", ""),
            "test_results": result.get("test_results", []),
        })