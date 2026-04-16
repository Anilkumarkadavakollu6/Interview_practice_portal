from django.core.management.base import BaseCommand
from interviews.models import Question
from interviews.keyword_evaluator import KEYWORD_BANK


class Command(BaseCommand):
    help = "Verify keyword bank covers seeded questions"

    def handle(self, *args, **kwargs):
        covered   = 0
        uncovered = []

        for question in Question.objects.all():
            if question.text in KEYWORD_BANK:
                covered += 1
            else:
                uncovered.append(f"  [ID {question.id}] {question.text[:70]}")

        self.stdout.write(self.style.SUCCESS(f"\n✅ {covered} questions have keyword coverage"))

        if uncovered:
            self.stdout.write(self.style.WARNING(
                f"\n⚠️  {len(uncovered)} questions fall back to Gemini:\n" +
                "\n".join(uncovered)
            ))
        else:
            self.stdout.write(self.style.SUCCESS("✅ All questions have keyword coverage — zero API calls needed!"))    