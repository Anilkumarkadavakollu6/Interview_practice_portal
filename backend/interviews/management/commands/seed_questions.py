from django.core.management.base import BaseCommand
from interviews.models import Role, Question

SEED_DATA = {
    # ── Existing 10 roles (unchanged) ─────────────────────────────────────────
    1: {
        "title": "Full Stack Developer", "difficulty": "Advanced",
        "color": "#00D4FF", "icon": "⬡",
        "questions": [
            ("Explain the difference between REST and GraphQL APIs and when you'd use each.", "technical", 1),
            ("Walk me through how you'd architect a scalable web app from scratch.", "system_design", 2),
            ("How do you manage state in a large React application?", "technical", 3),
            ("Describe a time you resolved a production incident. What was your process?", "behavioral", 4),
            ("What is the event loop in Node.js and how does it affect async code?", "technical", 5),
            ("Tell me about the hardest bug you ever fixed.", "behavioral", 6),
        ],
    },
    2: {
        "title": "Data Scientist", "difficulty": "Expert",
        "color": "#FF6B6B", "icon": "◈",
        "questions": [
            ("Explain the bias-variance tradeoff and how you handle it in practice.", "technical", 1),
            ("How would you detect and handle class imbalance in a dataset?", "technical", 2),
            ("Walk me through building a recommendation system from scratch.", "system_design", 3),
            ("Describe a project where your model failed in production. What did you learn?", "behavioral", 4),
            ("What's the difference between bagging and boosting?", "technical", 5),
            ("How do you communicate model results to non-technical stakeholders?", "behavioral", 6),
        ],
    },
    3: {
        "title": "DevOps Engineer", "difficulty": "Advanced",
        "color": "#4ECDC4", "icon": "⬢",
        "questions": [
            ("How would you design a zero-downtime deployment pipeline?", "system_design", 1),
            ("Explain Kubernetes networking — services, ingress, and CNI plugins.", "technical", 2),
            ("How do you monitor and alert on distributed system failures?", "technical", 3),
            ("Describe a time you improved deployment frequency significantly.", "behavioral", 4),
            ("Walk me through your approach to infrastructure-as-code best practices.", "technical", 5),
            ("How would you implement secrets management across microservices?", "system_design", 6),
        ],
    },
    4: {
        "title": "Backend Engineer", "difficulty": "Intermediate",
        "color": "#FFE66D", "icon": "◆",
        "questions": [
            ("What is database indexing and when should you avoid it?", "technical", 1),
            ("Explain the CAP theorem with a real-world example.", "technical", 2),
            ("How would you design a rate limiter for a public API?", "system_design", 3),
            ("Describe your approach to writing testable backend code.", "technical", 4),
            ("Tell me about a performance bottleneck you identified and fixed.", "behavioral", 5),
            ("How do you handle database migrations in production without downtime?", "technical", 6),
        ],
    },
    5: {
        "title": "Machine Learning Engineer", "difficulty": "Expert",
        "color": "#A8E6CF", "icon": "◉",
        "questions": [
            ("How do you take a model from notebook to production-ready service?", "system_design", 1),
            ("Explain attention mechanisms and why they work better than RNNs.", "technical", 2),
            ("How would you implement online learning for a real-time recommendation system?", "system_design", 3),
            ("Describe your experience with MLOps pipelines and model monitoring.", "behavioral", 4),
            ("What are common failure modes of RAG systems and how do you fix them?", "technical", 5),
            ("How do you evaluate an LLM-based feature in production?", "technical", 6),
        ],
    },
    6: {
        "title": "Frontend Engineer", "difficulty": "Intermediate",
        "color": "#DDA0F5", "icon": "◇",
        "questions": [
            ("Explain the virtual DOM and reconciliation in React.", "technical", 1),
            ("How do you optimize a React app with performance bottlenecks?", "technical", 2),
            ("What CSS strategies do you use for responsive, accessible layouts?", "technical", 3),
            ("Describe how you'd implement infinite scroll efficiently.", "system_design", 4),
            ("Tell me about a complex UI component you built from scratch.", "behavioral", 5),
            ("How do you approach cross-browser compatibility issues?", "behavioral", 6),
        ],
    },
    7: {
        "title": "Cloud Architect", "difficulty": "Expert",
        "color": "#FFB347", "icon": "⬟",
        "questions": [
            ("How would you architect a multi-region, highly available system on AWS?", "system_design", 1),
            ("Explain the differences between AWS Lambda, ECS, and EKS.", "technical", 2),
            ("How do you approach cost optimization in a cloud environment?", "technical", 3),
            ("Describe designing a disaster recovery strategy with RTO under 15 minutes.", "system_design", 4),
            ("How do you enforce security and compliance in cloud infrastructure?", "technical", 5),
            ("Tell me about a major cloud migration you led.", "behavioral", 6),
        ],
    },
    8: {
        "title": "Security Engineer", "difficulty": "Advanced",
        "color": "#FF8B94", "icon": "◈",
        "questions": [
            ("Walk me through the OWASP Top 10 and how you mitigate each.", "technical", 1),
            ("How would you perform a threat model for a new microservices system?", "system_design", 2),
            ("Explain how you'd implement secure authentication with JWT and refresh tokens.", "technical", 3),
            ("Describe a vulnerability you discovered and disclosed responsibly.", "behavioral", 4),
            ("How do you approach penetration testing a REST API?", "technical", 5),
            ("What is your process for responding to a live security incident?", "behavioral", 6),
        ],
    },
    9: {
        "title": "Product Manager", "difficulty": "Intermediate",
        "color": "#B5EAD7", "icon": "⬡",
        "questions": [
            ("How do you prioritize a backlog when everything seems urgent?", "behavioral", 1),
            ("Walk me through how you'd define success metrics for a new feature.", "technical", 2),
            ("Describe a product decision you made with incomplete data.", "behavioral", 3),
            ("How do you align engineering, design, and business stakeholders?", "behavioral", 4),
            ("How would you approach improving user retention by 20%?", "system_design", 5),
            ("Tell me about a product launch that didn't go as planned.", "behavioral", 6),
        ],
    },
    10: {
        "title": "AI/LLM Engineer", "difficulty": "Expert",
        "color": "#C7CEEA", "icon": "◉",
        "questions": [
            ("Explain RAG architecture and the trade-offs of different chunking strategies.", "technical", 1),
            ("How do you evaluate the quality of an LLM-powered feature?", "technical", 2),
            ("Design a production LLM pipeline with latency under 2 seconds.", "system_design", 3),
            ("What techniques do you use to reduce hallucination in LLM outputs?", "technical", 4),
            ("Describe fine-tuning vs prompt engineering — when do you choose each?", "technical", 5),
            ("How do you handle prompt injection and adversarial inputs?", "technical", 6),
        ],
    },

    # ── New 10 roles ───────────────────────────────────────────────────────────

    11: {
        "title": "Electrical Engineer", "difficulty": "Intermediate",
        "color": "#F7DC6F", "icon": "⚡",
        "questions": [
            ("Explain the difference between AC and DC circuits and real-world applications of each.", "technical", 1),
            ("What is a PID controller and how would you tune one for a motor control system?", "technical", 2),
            ("How would you design a power distribution system for a mid-sized industrial facility?", "system_design", 3),
            ("Explain Thevenin's theorem and walk me through solving a circuit using it.", "technical", 4),
            ("Describe a time you diagnosed and fixed a critical electrical fault under pressure.", "behavioral", 5),
            ("What safety protocols do you follow when working with high-voltage systems?", "behavioral", 6),
        ],
    },
    12: {
        "title": "Electronics & Communication Engineer", "difficulty": "Intermediate",
        "color": "#82E0AA", "icon": "📡",
        "questions": [
            ("Explain the difference between amplitude modulation and frequency modulation with use cases.", "technical", 1),
            ("How does OFDM work and why is it used in modern wireless communication standards like 4G and 5G?", "technical", 2),
            ("Walk me through the design of a low-noise amplifier for a receiver front end.", "system_design", 3),
            ("What is the significance of the Shannon-Hartley theorem in communication system design?", "technical", 4),
            ("Describe a project where you designed or tested an RF or communication circuit.", "behavioral", 5),
            ("How would you troubleshoot signal degradation in a long-distance fiber optic link?", "technical", 6),
        ],
    },
    13: {
        "title": "Embedded Systems Engineer", "difficulty": "Advanced",
        "color": "#85C1E9", "icon": "◈",
        "questions": [
            ("Explain the difference between RTOS and bare-metal programming — when do you choose each?", "technical", 1),
            ("How do you manage memory constraints in a microcontroller with 32KB of RAM?", "technical", 2),
            ("Walk me through designing a firmware update mechanism for a deployed IoT device.", "system_design", 3),
            ("What is DMA and how does it improve performance in embedded systems?", "technical", 4),
            ("Describe how you debugged a hard-to-reproduce timing issue in an embedded system.", "behavioral", 5),
            ("How do you approach writing portable, hardware-agnostic embedded C code?", "technical", 6),
        ],
    },
    14: {
        "title": "VLSI Design Engineer", "difficulty": "Expert",
        "color": "#F1948A", "icon": "◆",
        "questions": [
            ("Explain the full ASIC design flow from RTL to GDSII.", "technical", 1),
            ("What is setup time and hold time violation — how do you fix each?", "technical", 2),
            ("Walk me through designing a low-power flip-flop for a battery-powered SoC.", "system_design", 3),
            ("Explain clock domain crossing and the techniques used to handle it safely.", "technical", 4),
            ("Describe a time you found a critical bug during verification. What was your process?", "behavioral", 5),
            ("What is the difference between static timing analysis and dynamic simulation?", "technical", 6),
        ],
    },
    15: {
        "title": "HR Manager", "difficulty": "Intermediate",
        "color": "#C39BD3", "icon": "⬡",
        "questions": [
            ("How do you design an onboarding program that reduces first-year attrition?", "system_design", 1),
            ("Describe how you handled a serious conflict between two senior employees.", "behavioral", 2),
            ("How do you measure the effectiveness of a training and development program?", "technical", 3),
            ("Walk me through your approach to designing a compensation and benefits structure.", "system_design", 4),
            ("Tell me about a time you had to implement an unpopular HR policy. How did you manage it?", "behavioral", 5),
            ("How do you ensure diversity, equity, and inclusion in your hiring process?", "behavioral", 6),
        ],
    },
    16: {
        "title": "Business Analyst", "difficulty": "Intermediate",
        "color": "#76D7C4", "icon": "◇",
        "questions": [
            ("Walk me through how you gather and document business requirements from stakeholders.", "technical", 1),
            ("How do you prioritize requirements when stakeholders have conflicting needs?", "behavioral", 2),
            ("Describe how you would model an as-is vs to-be business process using BPMN.", "system_design", 3),
            ("How do you validate that a delivered solution actually meets the original business need?", "technical", 4),
            ("Tell me about a project where requirements changed mid-way. How did you handle it?", "behavioral", 5),
            ("What KPIs would you define to measure the success of a new CRM implementation?", "technical", 6),
        ],
    },
    17: {
        "title": "Sales & Business Development", "difficulty": "Intermediate",
        "color": "#F0B27A", "icon": "⬟",
        "questions": [
            ("Walk me through your end-to-end sales process from lead generation to closing.", "technical", 1),
            ("How do you handle a prospect who says your product is too expensive?", "behavioral", 2),
            ("Describe how you would build a go-to-market strategy for a new B2B SaaS product.", "system_design", 3),
            ("Tell me about the largest deal you closed. What made the difference?", "behavioral", 4),
            ("How do you identify and qualify high-value leads in a competitive market?", "technical", 5),
            ("Describe a time you lost a major deal. What did you learn from it?", "behavioral", 6),
        ],
    },
    18: {
        "title": "Content & Marketing Manager", "difficulty": "Intermediate",
        "color": "#F1948A", "icon": "◉",
        "questions": [
            ("How do you build a content strategy that drives organic growth and brand awareness?", "system_design", 1),
            ("Walk me through how you measure the ROI of a content marketing campaign.", "technical", 2),
            ("Describe a campaign you ran that significantly exceeded its targets. What drove success?", "behavioral", 3),
            ("How do you approach SEO content creation without sacrificing readability?", "technical", 4),
            ("Tell me about a time a campaign underperformed. What did you do?", "behavioral", 5),
            ("How do you build and manage a content calendar across multiple channels?", "system_design", 6),
        ],
    },
    19: {
        "title": "HR Behavioural Round", "difficulty": "Intermediate",
        "color": "#AED6F1", "icon": "⬡",
        "questions": [
            ("Tell me about yourself — walk me through your background and what brought you here.", "behavioral", 1),
            ("Describe a situation where you had to work with a difficult team member. What did you do?", "behavioral", 2),
            ("Tell me about a time you failed at something important. What did you learn?", "behavioral", 3),
            ("Where do you see yourself in 5 years and how does this role fit into that plan?", "behavioral", 4),
            ("Describe a time you had to manage multiple deadlines simultaneously. How did you cope?", "behavioral", 5),
            ("Why do you want to leave your current company and what are you looking for next?", "behavioral", 6),
        ],
    },
    20: {
        "title": "Operations Manager", "difficulty": "Intermediate",
        "color": "#A9DFBF", "icon": "◆",
        "questions": [
            ("How do you identify and eliminate bottlenecks in an operational workflow?", "technical", 1),
            ("Walk me through how you would implement a lean or Six Sigma improvement project.", "system_design", 2),
            ("Describe a time you had to manage a major operational crisis. What was your approach?", "behavioral", 3),
            ("How do you build KPIs and dashboards to monitor operational health in real time?", "technical", 4),
            ("Tell me about a process improvement you led that saved significant time or cost.", "behavioral", 5),
            ("How do you manage vendor relationships and ensure SLA compliance?", "technical", 6),
        ],
    },
}


class Command(BaseCommand):
    help = 'Seed all 20 roles and 120 questions into the database'

    def handle(self, *args, **kwargs):
        created_count = 0
        updated_count = 0
        question_count = 0

        for role_id, data in SEED_DATA.items():
            role, created = Role.objects.update_or_create(
                id=role_id,
                defaults={
                    'name':       data['title'],
                    'title':      data['title'],
                    'difficulty': data['difficulty'],
                    'color':      data['color'],
                    'icon':       data['icon'],
                },
            )

            if created:
                created_count += 1
                self.stdout.write(f"  ✚ Created : {role.title}")
            else:
                updated_count += 1
                self.stdout.write(f"  ↻ Updated : {role.title}")

            for text, category, order in data['questions']:
                _, q_created = Question.objects.get_or_create(
                    role=role,
                    text=text,
                    defaults={'category': category, 'order': order},
                )
                if q_created:
                    question_count += 1

        self.stdout.write(self.style.SUCCESS(
            f'\n✅ Seeding complete!\n'
            f'   Roles   : {created_count} created, {updated_count} updated\n'
            f'   Questions: {question_count} new questions added\n'
            f'   Total   : 20 roles, 120 questions in database'
        ))