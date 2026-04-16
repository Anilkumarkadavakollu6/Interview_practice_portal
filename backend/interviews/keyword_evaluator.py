"""
Keyword-based evaluator — zero API calls, works offline.
Each question has 20-25 keywords split into tiers:
  - core     : must-have concepts (high weight)
  - important: good-to-have (medium weight)
  - bonus    : extra depth (low weight)

Scoring formula:
  technical_score    = weighted keyword match (0-10)
  communication_score = based on answer length + structure (0-10)
  overall_score      = (technical * 0.6) + (communication * 0.4)
"""

import re
import logging

logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────────────────────
# KEYWORD BANK
# Key = exact question text (must match Question.text in DB)
# Each entry has: core, important, bonus, model_answer, verdict_map
# ─────────────────────────────────────────────────────────────────────────────

KEYWORD_BANK = {

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 1 — Full Stack Developer
    # ══════════════════════════════════════════════════════════════════════════

    "Explain the difference between REST and GraphQL APIs and when you'd use each.": {
        "core":      ["rest", "graphql", "endpoint", "query", "mutation", "over-fetching", "under-fetching"],
        "important": ["http", "json", "schema", "flexible", "stateless", "client", "server", "request"],
        "bonus":     ["subscription", "resolver", "introspection", "versioning", "caching", "apollo", "axios"],
        "model_answer": "REST uses fixed endpoints where each URL returns a fixed data structure. GraphQL uses a single endpoint where the client specifies exactly what data it needs, avoiding over-fetching and under-fetching. Use REST for simple CRUD APIs and public APIs; use GraphQL when clients need flexible queries or you have multiple frontend clients with different data needs.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Walk me through how you'd architect a scalable web app from scratch.": {
        "core":      ["load balancer", "database", "cache", "cdn", "microservices", "api gateway", "scalability"],
        "important": ["redis", "nginx", "docker", "kubernetes", "horizontal scaling", "vertical scaling", "stateless"],
        "bonus":     ["message queue", "kafka", "rabbitmq", "circuit breaker", "service mesh", "monitoring", "observability"],
        "model_answer": "Start with a stateless application layer behind a load balancer. Use a relational database with read replicas for data persistence. Add Redis caching for hot data. Serve static assets via CDN. As load grows, extract services into microservices behind an API gateway. Add message queues for async processing and implement monitoring with metrics and alerts.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you manage state in a large React application?": {
        "core":      ["state", "redux", "context", "component", "props", "zustand", "recoil"],
        "important": ["usestate", "usereducer", "global state", "local state", "immutable", "selector", "action"],
        "bonus":     ["memoization", "usememo", "usecallback", "performance", "devtools", "middleware", "thunk"],
        "model_answer": "For small apps, React's useState and useContext are sufficient. For large apps, use a dedicated state manager like Redux Toolkit or Zustand. Keep server state separate using React Query or SWR. Minimize global state — most state should be local to the component that owns it. Use selectors to avoid unnecessary re-renders.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe a time you resolved a production incident. What was your process?": {
        "core":      ["incident", "production", "root cause", "rollback", "monitor", "alert", "resolve"],
        "important": ["postmortem", "on-call", "logs", "metrics", "triage", "communication", "stakeholder"],
        "bonus":     ["blameless", "runbook", "sla", "mttr", "sentry", "datadog", "pagerduty"],
        "model_answer": "When a production incident hits, the first step is to assess impact and communicate to stakeholders. Then triage — check logs, metrics, and recent deployments. Roll back if a recent deploy is the cause. Fix forward only if rollback is impossible. After resolution, write a blameless postmortem with a timeline, root cause, and action items to prevent recurrence.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "What is the event loop in Node.js and how does it affect async code?": {
        "core":      ["event loop", "callback", "async", "non-blocking", "single thread", "promise", "await"],
        "important": ["call stack", "task queue", "microtask", "libuv", "i/o", "setTimeout", "setImmediate"],
        "bonus":     ["worker thread", "cluster", "event emitter", "backpressure", "concurrency", "v8", "heap"],
        "model_answer": "Node.js is single-threaded and uses the event loop to handle async operations. The event loop continuously checks the call stack and task queue. I/O operations are offloaded to libuv thread pool. When complete, their callbacks are pushed to the queue. Promises and async/await use microtask queue which has higher priority than the task queue.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Tell me about the hardest bug you ever fixed.": {
        "core":      ["debug", "root cause", "reproduce", "fix", "investigation", "log", "isolate"],
        "important": ["systematic", "hypothesis", "test", "environment", "edge case", "timing", "regression"],
        "bonus":     ["bisect", "profiler", "memory leak", "race condition", "heisenbug", "breakpoint", "git bisect"],
        "model_answer": "Describe a specific bug with real complexity — ideally a race condition, memory leak, or environment-specific issue. Walk through your systematic debugging process: reproducing reliably, forming hypotheses, narrowing scope with logs or a debugger, identifying the root cause, and verifying the fix. Highlight what you learned and how you prevented recurrence.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 2 — Data Scientist
    # ══════════════════════════════════════════════════════════════════════════

    "Explain the bias-variance tradeoff and how you handle it in practice.": {
        "core":      ["bias", "variance", "overfitting", "underfitting", "tradeoff", "generalization", "error"],
        "important": ["regularization", "cross-validation", "training", "test", "complexity", "model", "noise"],
        "bonus":     ["l1", "l2", "dropout", "ensemble", "learning curve", "validation curve", "hyperparameter"],
        "model_answer": "High bias means the model is too simple and underfits the data. High variance means it memorizes training data and fails on new data. The tradeoff is that reducing one often increases the other. In practice I handle this with cross-validation to detect overfitting, regularization (L1/L2) to reduce variance, and learning curves to diagnose which problem dominates.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How would you detect and handle class imbalance in a dataset?": {
        "core":      ["class imbalance", "oversample", "undersample", "smote", "recall", "precision", "f1"],
        "important": ["stratified", "minority", "majority", "roc", "auc", "threshold", "weight"],
        "bonus":     ["adasyn", "focal loss", "cost-sensitive", "confusion matrix", "pr curve", "resampling", "synthetic"],
        "model_answer": "First detect imbalance by checking class distribution. Handle it by: adjusting class weights in the loss function, oversampling the minority class with SMOTE, or undersampling the majority class. Use stratified k-fold cross-validation. Evaluate with F1, precision-recall curve, and AUC-ROC rather than accuracy. Never evaluate on a non-stratified test set.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Walk me through building a recommendation system from scratch.": {
        "core":      ["collaborative filtering", "content-based", "matrix factorization", "user", "item", "similarity", "recommendation"],
        "important": ["cold start", "implicit feedback", "explicit feedback", "cosine similarity", "embedding", "precision at k", "recall at k"],
        "bonus":     ["als", "svd", "neural collaborative filtering", "two tower", "a/b test", "diversity", "serendipity"],
        "model_answer": "Start with collaborative filtering using matrix factorization (ALS or SVD) on user-item interaction data. Handle cold start with content-based features. Evaluate offline with precision@k and recall@k. Build a two-tower neural model for scale. Serve candidates with approximate nearest neighbor search, then re-rank with a lightweight model. A/B test in production.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe a project where your model failed in production. What did you learn?": {
        "core":      ["failure", "production", "data drift", "monitoring", "retrain", "lesson", "model"],
        "important": ["distribution shift", "feature", "pipeline", "alert", "rollback", "baseline", "metrics"],
        "bonus":     ["concept drift", "shadow mode", "canary", "data quality", "feedback loop", "logging", "observability"],
        "model_answer": "A strong answer describes a specific failure — data distribution shift, training-serving skew, or silent feature corruption. Explain how you detected the failure (monitoring metrics dropped), how you diagnosed it (compared training vs production distributions), how you fixed it (retrain with recent data, add data validation), and what monitoring you added to prevent recurrence.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "What's the difference between bagging and boosting?": {
        "core":      ["bagging", "boosting", "ensemble", "random forest", "adaboost", "gradient boosting", "parallel"],
        "important": ["sequential", "weak learner", "variance", "bias", "bootstrap", "weight", "xgboost"],
        "bonus":     ["lightgbm", "catboost", "overfitting", "learning rate", "trees", "aggregation", "sampling"],
        "model_answer": "Bagging trains multiple models in parallel on random subsets of data and averages predictions to reduce variance — Random Forest is a classic example. Boosting trains models sequentially where each model corrects the errors of the previous one, reducing bias — XGBoost and AdaBoost are examples. Bagging works well with high-variance models; boosting works well with high-bias models.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you communicate model results to non-technical stakeholders?": {
        "core":      ["simplify", "visualize", "business impact", "stakeholder", "non-technical", "metric", "story"],
        "important": ["chart", "dashboard", "accuracy", "revenue", "risk", "plain language", "analogy"],
        "bonus":     ["shap", "lime", "explainability", "executive summary", "roi", "tableau", "powerbi"],
        "model_answer": "Translate model metrics into business outcomes — instead of 'AUC 0.87', say 'the model correctly identifies 87% of high-risk customers'. Use simple visualizations: bar charts, confusion matrix in plain terms. Lead with the business recommendation, then show supporting evidence. Avoid jargon. Use analogies. Prepare a one-page executive summary with key findings and recommended actions.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 3 — DevOps Engineer
    # ══════════════════════════════════════════════════════════════════════════

    "How would you design a zero-downtime deployment pipeline?": {
        "core":      ["blue green", "canary", "rolling update", "deployment", "zero downtime", "pipeline", "health check"],
        "important": ["ci/cd", "jenkins", "github actions", "rollback", "load balancer", "smoke test", "feature flag"],
        "bonus":     ["argo cd", "spinnaker", "gitops", "immutable", "traffic shifting", "chaos", "observability"],
        "model_answer": "Use blue-green or canary deployment strategies. Blue-green keeps two identical environments and switches traffic instantly. Canary gradually shifts traffic (5% → 25% → 100%) while monitoring error rates. Combine with automated smoke tests post-deploy and immediate rollback triggers if error rate spikes. Feature flags let you decouple deployment from release.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Explain Kubernetes networking — services, ingress, and CNI plugins.": {
        "core":      ["service", "ingress", "pod", "cluster", "cni", "network", "kubernetes"],
        "important": ["clusterip", "nodeport", "loadbalancer", "nginx ingress", "dns", "namespace", "overlay"],
        "bonus":     ["calico", "flannel", "cilium", "network policy", "service mesh", "istio", "tls"],
        "model_answer": "In Kubernetes, a Service provides a stable IP and DNS name for a set of pods. ClusterIP is internal only, NodePort exposes on node ports, LoadBalancer provisions a cloud LB. Ingress routes HTTP/HTTPS traffic to services based on rules. CNI plugins like Calico or Cilium handle the actual packet routing between pods across nodes.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you monitor and alert on distributed system failures?": {
        "core":      ["monitoring", "alert", "metrics", "logs", "tracing", "distributed", "observability"],
        "important": ["prometheus", "grafana", "jaeger", "sla", "latency", "error rate", "dashboard"],
        "bonus":     ["opentelemetry", "slo", "sli", "burn rate", "cardinality", "sampling", "correlation"],
        "model_answer": "Use the three pillars of observability: metrics (Prometheus + Grafana), logs (ELK stack or Loki), and distributed traces (Jaeger or Tempo). Define SLOs for latency and error rate. Alert on SLO burn rate rather than raw thresholds to reduce noise. Correlate traces with logs using a shared trace ID. Use synthetic monitoring for proactive detection.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe a time you improved deployment frequency significantly.": {
        "core":      ["deployment frequency", "ci/cd", "pipeline", "automation", "release", "improve", "velocity"],
        "important": ["bottleneck", "test", "review", "trunk based", "branch", "feedback", "time"],
        "bonus":     ["dora", "lead time", "change failure rate", "mttr", "devex", "shift left", "culture"],
        "model_answer": "A strong answer describes a measurable improvement — e.g., from monthly to daily deploys. Explain what blocked deployment frequency (long test suites, manual approvals, environment drift) and what you changed (parallel test execution, automated smoke tests, trunk-based development, environment-as-code). Quantify the result using DORA metrics.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Walk me through your approach to infrastructure-as-code best practices.": {
        "core":      ["infrastructure as code", "terraform", "idempotent", "version control", "reproducible", "module", "state"],
        "important": ["dry", "remote state", "drift detection", "plan", "apply", "workspace", "variable"],
        "bonus":     ["pulumi", "ansible", "cloudformation", "sentinel", "opa", "atlantis", "tfsec"],
        "model_answer": "Use Terraform with remote state stored in S3 with DynamoDB locking. Structure code into reusable modules. Keep environments (dev/staging/prod) in separate workspaces or directories. Always run plan before apply. Enforce policy-as-code with OPA or Sentinel. Run drift detection in CI. Pin provider versions. Never store secrets in code — use Vault or AWS Secrets Manager.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How would you implement secrets management across microservices?": {
        "core":      ["secrets", "vault", "encryption", "microservices", "rotate", "access control", "secret"],
        "important": ["aws secrets manager", "kubernetes secrets", "environment variable", "least privilege", "audit", "ttl", "sidecar"],
        "bonus":     ["sealed secrets", "external secrets operator", "iam role", "dynamic secret", "envelope encryption", "hsm", "zero trust"],
        "model_answer": "Use HashiCorp Vault or AWS Secrets Manager as the central secrets store. Never hardcode secrets or commit them to source control. In Kubernetes, use the External Secrets Operator to sync secrets from Vault into Kubernetes secrets. Assign each microservice its own IAM role or Vault policy following least-privilege. Enable automatic rotation and audit logging on all secret access.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 4 — Backend Engineer
    # ══════════════════════════════════════════════════════════════════════════

    "What is database indexing and when should you avoid it?": {
        "core":      ["index", "b-tree", "query", "performance", "slow query", "primary key", "search"],
        "important": ["composite index", "covering index", "full table scan", "write performance", "storage", "cardinality"],
        "bonus":     ["hash index", "partial index", "gin", "gist", "explain analyze", "vacuum", "statistics"],
        "model_answer": "Database indexes are data structures that speed up read queries by allowing the database to find rows without scanning the full table. Avoid indexes when: the table is small, the column has low cardinality (few unique values), the table has very frequent writes since indexes slow down inserts/updates, or the column is rarely used in WHERE clauses.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Explain the CAP theorem with a real-world example.": {
        "core":      ["cap", "consistency", "availability", "partition tolerance", "distributed", "network"],
        "important": ["eventual consistency", "strong consistency", "cassandra", "mongodb", "zookeeper", "trade-off"],
        "bonus":     ["acid", "base", "dynamo", "spanner", "linearizability", "quorum", "replication"],
        "model_answer": "CAP theorem states a distributed system can only guarantee two of three: Consistency (all nodes see same data), Availability (every request gets a response), Partition Tolerance (system works despite network failures). Since partitions are unavoidable, you choose CP or AP. Cassandra is AP — it stays available during partitions but may return stale data. HBase is CP — it stays consistent but may reject requests during partitions.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How would you design a rate limiter for a public API?": {
        "core":      ["rate limit", "token bucket", "sliding window", "fixed window", "redis", "throttle", "limit"],
        "important": ["api key", "ip address", "counter", "ttl", "header", "429", "quota"],
        "bonus":     ["leaky bucket", "distributed rate limit", "lua script", "atomic", "burst", "tier", "backoff"],
        "model_answer": "Use the token bucket or sliding window algorithm stored in Redis for distributed rate limiting. Key rate limits by API key or IP. Use Redis atomic operations (Lua scripts or INCR + EXPIRE) to avoid race conditions. Return 429 with Retry-After header when limit exceeded. Support tiered limits per subscription plan. For global rate limiting across multiple servers, use a centralized Redis cluster.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe your approach to writing testable backend code.": {
        "core":      ["unit test", "integration test", "dependency injection", "mock", "interface", "coverage", "tdd"],
        "important": ["separation of concerns", "single responsibility", "stub", "fixture", "pytest", "jest", "arrange act assert"],
        "bonus":     ["contract test", "property-based testing", "mutation testing", "test pyramid", "factory", "snapshot", "bdd"],
        "model_answer": "Write testable code by following SOLID principles — especially dependency injection and single responsibility. Separate business logic from I/O and framework code. Use interfaces/protocols so dependencies can be mocked. Follow the test pyramid: many unit tests, fewer integration tests, minimal E2E tests. Use AAA pattern (Arrange-Act-Assert). Aim for high coverage on business logic, not boilerplate.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Tell me about a performance bottleneck you identified and fixed.": {
        "core":      ["bottleneck", "profiler", "optimize", "query", "latency", "performance", "fix"],
        "important": ["n+1", "index", "cache", "benchmark", "measurement", "slow", "cpu"],
        "bonus":     ["flame graph", "explain analyze", "apm", "p99", "connection pool", "async", "batch"],
        "model_answer": "A strong answer describes finding a bottleneck with data — profiling tools, APM dashboards, or slow query logs. Classic examples include N+1 queries (fix with eager loading), missing indexes (fix with EXPLAIN ANALYZE), or synchronous calls that should be async. Quantify the before/after improvement. Emphasize measuring first, then optimizing, and verifying the fix didn't introduce regressions.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you handle database migrations in production without downtime?": {
        "core":      ["migration", "backward compatible", "zero downtime", "column", "index", "deploy", "rollback"],
        "important": ["expand contract", "shadow column", "concurrent index", "transaction", "lock", "alembic", "flyway"],
        "bonus":     ["blue green", "dual write", "online ddl", "gh-ost", "pt-online-schema-change", "replication lag", "schema"],
        "model_answer": "Use the expand-contract pattern: first add new columns/tables (expand), deploy new code that writes to both old and new, migrate data in background, then remove old columns (contract). Never rename columns directly. Add indexes concurrently to avoid table locks. Use tools like gh-ost for large table migrations on MySQL. Always make migrations backward compatible so rollback is possible.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 5 — Machine Learning Engineer
    # ══════════════════════════════════════════════════════════════════════════

    "How do you take a model from notebook to production-ready service?": {
        "core":      ["serving", "api", "docker", "pipeline", "feature store", "inference", "production"],
        "important": ["fastapi", "flask", "mlflow", "reproducibility", "versioning", "monitoring", "latency"],
        "bonus":     ["triton", "torchserve", "bentoml", "onnx", "quantization", "batch inference", "shadow mode"],
        "model_answer": "Refactor notebook code into modular Python with unit tests. Package with Docker. Build a reproducible training pipeline with tracked experiments (MLflow). Serve inference via FastAPI or a model serving platform (Triton, BentoML). Add feature validation at serving time. Monitor prediction distributions and model performance metrics. Use CI/CD for model retraining and redeployment.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Explain attention mechanisms and why they work better than RNNs.": {
        "core":      ["attention", "transformer", "rnn", "sequence", "query", "key", "value"],
        "important": ["self-attention", "multi-head", "positional encoding", "vanishing gradient", "parallel", "context"],
        "bonus":     ["bert", "gpt", "softmax", "dot product", "encoder", "decoder", "long range dependency"],
        "model_answer": "RNNs process sequences step by step and struggle with long-range dependencies due to vanishing gradients. Attention mechanisms allow the model to directly attend to any position in the sequence regardless of distance. Self-attention computes relationships between all positions in parallel using Query, Key, Value matrices. This parallelism makes transformers much faster to train and better at capturing long-range dependencies than RNNs.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How would you implement online learning for a real-time recommendation system?": {
        "core":      ["online learning", "real-time", "stream", "update", "model", "feedback", "recommendation"],
        "important": ["kafka", "feature", "incremental", "latency", "cold start", "exploration", "exploitation"],
        "bonus":     ["river", "vowpal wabbit", "bandit", "ucb", "thompson sampling", "decay", "concept drift"],
        "model_answer": "Use a streaming architecture with Kafka to consume user interaction events in real time. Update model parameters incrementally using online learning algorithms (SGD, Vowpal Wabbit) or contextual bandits for exploration-exploitation balance. Maintain a feature store for low-latency feature retrieval. Separate the fast online model (for recency) from a slower batch model (for accuracy). Monitor for concept drift and trigger retraining when metrics degrade.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe your experience with MLOps pipelines and model monitoring.": {
        "core":      ["mlops", "pipeline", "monitoring", "drift", "retrain", "versioning", "artifact"],
        "important": ["mlflow", "kubeflow", "airflow", "data drift", "model drift", "alert", "registry"],
        "bonus":     ["evidently", "whylogs", "great expectations", "feature store", "lineage", "ci/cd", "shadow mode"],
        "model_answer": "An MLOps pipeline covers: data validation, feature engineering, training, evaluation, and deployment. Use MLflow for experiment tracking and model registry. Orchestrate with Kubeflow or Airflow. Monitor data drift with Evidently or WhyLogs — alert when input distributions shift from training. Track model performance metrics per segment. Automate retraining when drift is detected or performance degrades past threshold.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "What are common failure modes of RAG systems and how do you fix them?": {
        "core":      ["rag", "retrieval", "hallucination", "chunk", "embedding", "context", "generation"],
        "important": ["vector store", "rerank", "relevance", "noise", "chunk size", "overlap", "recall"],
        "bonus":     ["hybrid search", "bm25", "hyde", "query rewriting", "lost in the middle", "faithfulness", "ragas"],
        "model_answer": "Common RAG failures: poor retrieval (wrong chunks returned) — fix with hybrid search (dense + BM25) and a reranker. Context overflow (too many chunks) — fix with better chunking and relevance filtering. Hallucination on retrieved context — fix with faithfulness evaluation and citation grounding. Lost-in-the-middle problem — place key context at the start or end of the prompt. Evaluate with RAGAS metrics: faithfulness, answer relevancy, context recall.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you evaluate an LLM-based feature in production?": {
        "core":      ["evaluation", "llm", "production", "metric", "hallucination", "quality", "benchmark"],
        "important": ["human eval", "a/b test", "latency", "cost", "faithfulness", "relevance", "regression"],
        "bonus":     ["llm judge", "ragas", "evals", "golden dataset", "shadow mode", "semantic similarity", "toxicity"],
        "model_answer": "Use a layered evaluation approach: offline evaluation against a golden dataset with automated metrics (BLEU, ROUGE, LLM-as-judge for faithfulness and relevance), then shadow mode to compare the new LLM feature against the baseline without user exposure, then A/B test with guardrails monitoring hallucination rate, user satisfaction, and cost per query. Build a regression test suite from production failures.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 6 — Frontend Engineer
    # ══════════════════════════════════════════════════════════════════════════

    "Explain the virtual DOM and reconciliation in React.": {
        "core":      ["virtual dom", "reconciliation", "diffing", "fiber", "real dom", "component", "render"],
        "important": ["key", "update", "re-render", "commit", "tree", "algorithm", "batching"],
        "bonus":     ["concurrent mode", "suspense", "scheduler", "priority", "lane", "hydration", "server component"],
        "model_answer": "React maintains a virtual DOM — a lightweight in-memory representation of the real DOM. When state changes, React creates a new virtual DOM tree and diffs it against the previous one (reconciliation) using the Fiber algorithm. Only the changed nodes are applied to the real DOM, minimizing expensive DOM operations. Keys help React identify which list items changed, moved, or were removed.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you optimize a React app with performance bottlenecks?": {
        "core":      ["memo", "usememo", "usecallback", "lazy loading", "code splitting", "re-render", "performance"],
        "important": ["profiler", "bundle size", "virtualization", "debounce", "throttle", "suspense", "tree shaking"],
        "bonus":     ["web vitals", "lcp", "fid", "cls", "lighthouse", "webpack", "react query"],
        "model_answer": "Profile first with React DevTools Profiler to identify unnecessary re-renders. Apply React.memo to pure components, useMemo for expensive computations, useCallback for stable function references. Code-split with React.lazy and Suspense. Virtualize long lists with react-window. Reduce bundle size with tree shaking. Measure Core Web Vitals (LCP, CLS, FID) in production with Lighthouse or web-vitals library.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "What CSS strategies do you use for responsive, accessible layouts?": {
        "core":      ["responsive", "flexbox", "grid", "media query", "accessibility", "aria", "semantic"],
        "important": ["mobile first", "breakpoint", "rem", "viewport", "contrast", "focus", "screen reader"],
        "bonus":     ["container query", "clamp", "logical property", "prefers-reduced-motion", "wcag", "axe", "skip link"],
        "model_answer": "Use CSS Grid and Flexbox for layout. Design mobile-first with min-width media queries. Use relative units (rem, em) for font sizes so they scale with user preferences. Write semantic HTML — use nav, main, article — so screen readers work correctly. Add ARIA labels where semantic HTML isn't enough. Ensure 4.5:1 color contrast ratio. Test with axe DevTools and keyboard-only navigation. Use prefers-reduced-motion to respect user OS settings.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe how you'd implement infinite scroll efficiently.": {
        "core":      ["infinite scroll", "intersection observer", "pagination", "virtual", "fetch", "scroll", "performance"],
        "important": ["throttle", "debounce", "cursor", "offset", "loading state", "sentinel", "react-query"],
        "bonus":     ["react-window", "react-virtual", "skeleton", "abort controller", "stale while revalidate", "preload", "cache"],
        "model_answer": "Use the Intersection Observer API to watch a sentinel element at the bottom of the list. When the sentinel enters the viewport, fetch the next page using cursor-based pagination (more stable than offset). Show a skeleton loader during fetch. For long lists, combine with virtualization (react-window) so only visible items are rendered to the DOM. Cancel in-flight requests on unmount with AbortController.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Tell me about a complex UI component you built from scratch.": {
        "core":      ["component", "reusable", "props", "state", "accessibility", "design", "custom"],
        "important": ["edge case", "api", "test", "keyboard", "event", "composable", "responsive"],
        "bonus":     ["headless", "compound component", "render prop", "portal", "focus trap", "storybook", "polymorphic"],
        "model_answer": "Describe a genuinely complex component — e.g., a multi-select combobox, date-range picker, or drag-and-drop kanban board. Cover the API design decisions (controlled vs uncontrolled, composable props), accessibility (keyboard navigation, ARIA roles, focus management), edge cases handled, and how you tested it. Bonus if you mention Storybook for documentation or a headless approach for flexible styling.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you approach cross-browser compatibility issues?": {
        "core":      ["cross-browser", "polyfill", "compatibility", "css prefix", "feature detection", "test", "browser"],
        "important": ["caniuse", "babel", "autoprefixer", "browserslist", "safari", "ie", "progressive enhancement"],
        "bonus":     ["browserstack", "postcss", "transpile", "graceful degradation", "webdriver", "playwright", "quirks mode"],
        "model_answer": "Start with a browserslist config to define supported browsers. Use Babel to transpile modern JS and Autoprefixer for CSS vendor prefixes. Check caniuse.com for feature support. Use feature detection (not browser sniffing) with conditional logic or polyfills. Test on real browsers via BrowserStack. Prefer progressive enhancement — build the core experience for all browsers, then enhance for modern ones.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 7 — Cloud Architect
    # ══════════════════════════════════════════════════════════════════════════

    "How would you architect a multi-region, highly available system on AWS?": {
        "core":      ["region", "availability zone", "failover", "route 53", "load balancer", "replication", "rds"],
        "important": ["aurora", "s3", "cloudfront", "active active", "active passive", "health check", "latency"],
        "bonus":     ["global accelerator", "rpo", "rto", "chaos engineering", "traffic shifting", "vpc peering", "transit gateway"],
        "model_answer": "Deploy across at least two AWS regions with active-active or active-passive configuration. Use Route 53 with health checks for DNS failover. Place stateless app servers in multiple AZs behind ALBs. Use Aurora Global Database for sub-second replication across regions. Store static assets in S3 with CloudFront CDN. Define RTO and RPO targets upfront as they drive all architectural decisions.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Explain the differences between AWS Lambda, ECS, and EKS.": {
        "core":      ["lambda", "ecs", "eks", "serverless", "container", "kubernetes", "compute"],
        "important": ["cold start", "fargate", "task", "pod", "scaling", "cost", "stateless"],
        "bonus":     ["provisioned concurrency", "event driven", "service mesh", "spot", "graviton", "ecr", "vpc"],
        "model_answer": "Lambda is serverless — you deploy functions, AWS manages all infrastructure, and you pay per invocation. Ideal for event-driven, short-lived workloads. ECS is AWS-managed container orchestration — simpler than Kubernetes, good for teams without Kubernetes expertise. EKS is managed Kubernetes — full K8s API, best when you need portability, advanced scheduling, or existing Kubernetes tooling. Use Lambda for async processing, ECS for simple microservices, EKS for complex orchestration needs.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you approach cost optimization in a cloud environment?": {
        "core":      ["cost", "reserved instance", "savings plan", "right sizing", "spot", "optimization", "waste"],
        "important": ["tagging", "budget alert", "idle resource", "s3 lifecycle", "data transfer", "cloudwatch", "trusted advisor"],
        "bonus":     ["compute optimizer", "cost anomaly detection", "graviton", "s3 intelligent tiering", "nat gateway", "vpc endpoint", "finops"],
        "model_answer": "Start with visibility — use AWS Cost Explorer and tagging to identify spend by team and service. Right-size instances using Compute Optimizer recommendations. Purchase Reserved Instances or Savings Plans for stable workloads. Use Spot instances for stateless, fault-tolerant workloads. Set up budget alerts. Remove idle resources. Optimize data transfer costs with VPC endpoints and CloudFront. Apply S3 lifecycle policies for infrequently accessed data.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe designing a disaster recovery strategy with RTO under 15 minutes.": {
        "core":      ["rto", "rpo", "disaster recovery", "failover", "backup", "replication", "recovery"],
        "important": ["pilot light", "warm standby", "active active", "route 53", "aurora", "runbook", "automation"],
        "bonus":     ["chaos engineering", "game day", "cross-region", "s3 replication", "lambda", "dns ttl", "health check"],
        "model_answer": "For RTO under 15 minutes, use a warm standby or active-active approach — not cold backup restore. Pre-provision infrastructure in the DR region at reduced capacity (warm standby). Use Aurora Global Database with sub-second replication. Set Route 53 health checks with failover routing and low TTL. Automate failover with Lambda and health check triggers. Run quarterly game days to validate and time the actual failover process.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you enforce security and compliance in cloud infrastructure?": {
        "core":      ["iam", "least privilege", "compliance", "encryption", "policy", "audit", "security"],
        "important": ["aws config", "cloudtrail", "guardduty", "scp", "kms", "vpc", "security group"],
        "bonus":     ["siem", "prowler", "cis benchmark", "soc2", "pci", "waf", "inspector"],
        "model_answer": "Apply least-privilege IAM policies. Use Service Control Policies in AWS Organizations to enforce guardrails across accounts. Enable AWS Config rules for continuous compliance monitoring. Use CloudTrail for audit logging and GuardDuty for threat detection. Encrypt data at rest with KMS and in transit with TLS. Run automated compliance scans (Prowler, CIS benchmarks). Separate workloads across accounts by security classification.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Tell me about a major cloud migration you led.": {
        "core":      ["migration", "cloud", "lift and shift", "plan", "risk", "cutover", "team"],
        "important": ["assessment", "dependency", "downtime", "rollback", "testing", "stakeholder", "timeline"],
        "bonus":     ["7 r's", "refactor", "replatform", "wave", "parallel run", "traffic shifting", "costing"],
        "model_answer": "A strong answer describes a real migration with scope, complexity, and a clear plan. Explain how you assessed the workload (dependencies, data volume, compliance requirements), chose a migration strategy (lift-and-shift vs re-platform), managed risk (parallel run, traffic shifting, rollback plan), and communicated progress to stakeholders. Quantify: number of workloads, downtime achieved vs target, cost change after migration.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 8 — Security Engineer
    # ══════════════════════════════════════════════════════════════════════════

    "Walk me through the OWASP Top 10 and how you mitigate each.": {
        "core":      ["injection", "xss", "broken authentication", "owasp", "csrf", "vulnerability", "sql injection"],
        "important": ["input validation", "parameterized query", "https", "jwt", "session", "encryption", "access control"],
        "bonus":     ["idor", "ssrf", "xxe", "deserialization", "csp", "hsts", "sast", "dast"],
        "model_answer": "OWASP Top 10 covers injection (use parameterized queries), broken access control (enforce server-side), cryptographic failures (use TLS, hash passwords with bcrypt), XSS (sanitize output, use CSP), insecure design (threat modeling), security misconfiguration (harden defaults), vulnerable components (dependency scanning), authentication failures (MFA, secure sessions), logging failures (centralized logging), SSRF (validate URLs server-side).",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How would you perform a threat model for a new microservices system?": {
        "core":      ["threat model", "stride", "attack surface", "trust boundary", "data flow", "threat", "mitigate"],
        "important": ["dfd", "asset", "actor", "spoofing", "tampering", "repudiation", "elevation of privilege"],
        "bonus":     ["pasta", "attack tree", "mitre att&ck", "red team", "threat intelligence", "kill chain", "zero trust"],
        "model_answer": "Use STRIDE methodology. Start with a data flow diagram of all services, data stores, and external actors. Identify trust boundaries — where data crosses security zones. For each component, enumerate STRIDE threats: Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege. Prioritize by likelihood × impact. Document mitigations for each threat. Review the model when architecture changes.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Explain how you'd implement secure authentication with JWT and refresh tokens.": {
        "core":      ["jwt", "refresh token", "access token", "expiry", "signature", "secret", "authentication"],
        "important": ["https", "httponly", "secure cookie", "rotation", "revoke", "payload", "algorithm"],
        "bonus":     ["rs256", "jku", "token family", "sliding window", "redis blacklist", "oauth", "pkce"],
        "model_answer": "Issue short-lived access tokens (JWTs, 15 minutes) and long-lived refresh tokens (7-30 days). Store refresh tokens server-side (Redis or DB) so they can be revoked. Store refresh tokens in httpOnly, Secure cookies — never localStorage. Sign JWTs with RS256 (asymmetric) for service-to-service scenarios. On refresh, rotate the refresh token (token rotation) and invalidate the old one. On logout, revoke the refresh token immediately.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe a vulnerability you discovered and disclosed responsibly.": {
        "core":      ["vulnerability", "disclosure", "responsible", "report", "cvss", "patch", "security"],
        "important": ["poc", "impact", "timeline", "vendor", "cve", "remediation", "bug bounty"],
        "bonus":     ["coordinated disclosure", "embargo", "cvss score", "exploit", "pentest", "writeup", "hall of fame"],
        "model_answer": "Describe a specific finding with technical depth: how you discovered it (pen test, code review, bug bounty), what the vulnerability was (e.g., IDOR, SSRF, auth bypass), how you assessed impact (data exposure, privilege escalation), and how you reported it (private disclosure to vendor, clear PoC, CVSS score). Emphasize not exploiting beyond proof of concept and cooperating with the vendor on a fix timeline before public disclosure.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you approach penetration testing a REST API?": {
        "core":      ["penetration test", "api", "rest", "authentication", "authorization", "injection", "enumeration"],
        "important": ["burp suite", "fuzzing", "token", "idor", "rate limiting", "swagger", "endpoint"],
        "bonus":     ["ffuf", "postman", "graphql introspection", "jwt attack", "mass assignment", "owasp api top 10", "wordlist"],
        "model_answer": "Start by mapping all endpoints from documentation (Swagger/OpenAPI) and traffic capture. Test authentication — missing auth, token reuse, JWT signature bypass. Test authorization — IDOR by swapping resource IDs, horizontal/vertical privilege escalation. Test input handling — injection, mass assignment, parameter pollution. Test rate limiting and business logic. Use Burp Suite for intercepting and fuzzing. Document findings with reproduction steps and CVSS scores.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "What is your process for responding to a live security incident?": {
        "core":      ["incident response", "contain", "eradicate", "recover", "forensics", "timeline", "isolate"],
        "important": ["triage", "communication", "evidence", "log", "preserve", "escalate", "stakeholder"],
        "bonus":     ["ir plan", "chain of custody", "siem", "edr", "ioc", "ttps", "lessons learned"],
        "model_answer": "Follow the NIST IR lifecycle: Prepare (have IR plan and tools ready), Detect & Analyze (confirm the incident, assess scope using logs and EDR), Contain (isolate affected systems without destroying evidence), Eradicate (remove malware, close attack vector), Recover (restore systems from clean backups, monitor for re-infection), Post-Incident (write timeline, identify root cause, improve detections). Communicate status to stakeholders at every phase.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 9 — Product Manager
    # ══════════════════════════════════════════════════════════════════════════

    "How do you prioritize a backlog when everything seems urgent?": {
        "core":      ["prioritize", "backlog", "framework", "impact", "effort", "stakeholder", "trade-off"],
        "important": ["moscow", "rice", "kano", "value", "urgency", "dependency", "roadmap"],
        "bonus":     ["icu", "weighted scoring", "opportunity solution tree", "jobs to be done", "north star", "okr", "cost of delay"],
        "model_answer": "Use a structured framework like RICE (Reach, Impact, Confidence, Effort) or MoSCoW to add objectivity. Anchor every item to a strategic goal or OKR. When everything feels urgent, run a forced ranking exercise with stakeholders. Separate what's urgent from what's important — not the same thing. Defer low-impact work no matter who asks. Communicate trade-offs transparently with stakeholders.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Walk me through how you'd define success metrics for a new feature.": {
        "core":      ["metric", "kpi", "success", "goal", "measure", "baseline", "north star"],
        "important": ["leading indicator", "lagging indicator", "retention", "engagement", "conversion", "guardrail", "experiment"],
        "bonus":     ["aarrr", "okr", "cohort", "funnel", "dau", "mau", "ltv"],
        "model_answer": "Start with the business outcome the feature supports (e.g., improve retention). Define a primary metric tied directly to that outcome (e.g., 7-day return rate). Add secondary metrics for depth (e.g., feature adoption rate, time-to-value). Add guardrail metrics to catch unintended harm (e.g., ensure support tickets don't increase). Set a baseline and target before launch. Run an A/B test to attribute changes causally.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe a product decision you made with incomplete data.": {
        "core":      ["decision", "ambiguity", "data", "assumption", "risk", "judgment", "outcome"],
        "important": ["proxy metric", "qualitative", "user research", "analogy", "reversible", "experiment", "learn"],
        "bonus":     ["bayesian", "bet", "two-way door", "pre-mortem", "confidence interval", "signal", "stakeholder"],
        "model_answer": "Describe a specific decision with real stakes. Explain what data you had and what was missing. Show how you reduced uncertainty — qualitative user interviews, proxy metrics, analogous product benchmarks. Frame the decision as a reversible bet with a clear hypothesis. Define what success and failure look like upfront. Describe the outcome and what you learned. Strong candidates show comfort with ambiguity and structured thinking without perfect information.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you align engineering, design, and business stakeholders?": {
        "core":      ["alignment", "stakeholder", "engineering", "design", "communication", "goal", "collaborate"],
        "important": ["roadmap", "tradeoff", "sprint", "planning", "shared goal", "conflict", "decision"],
        "bonus":     ["raci", "daci", "okr", "design sprint", "product review", "executive", "transparency"],
        "model_answer": "Align stakeholders through a shared outcome — an OKR or north star metric everyone owns. Hold regular product reviews with all three groups together, not separately. Use a DACI (Driver, Approver, Contributor, Informed) to clarify decision ownership upfront. When conflicts arise, refer back to the agreed strategic priority. Document decisions and rationale publicly so context isn't lost. Involve engineering and design in customer research so they understand the problem firsthand.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How would you approach improving user retention by 20%?": {
        "core":      ["retention", "churn", "cohort", "activation", "habit", "engagement", "aha moment"],
        "important": ["onboarding", "notification", "re-engagement", "segmentation", "funnel", "experiment", "survey"],
        "bonus":     ["day 1 day 7 day 30", "power user", "nps", "health score", "lifecycle email", "jobs to be done", "hook model"],
        "model_answer": "Start by diagnosing where users churn using cohort analysis and retention curves. Find the 'aha moment' — the action correlated with long-term retention — and optimize onboarding to get users there faster. Segment churned users and run interviews to understand why. Run experiments: personalized onboarding, contextual notifications, habit-forming feature nudges. Measure impact on Day 7 and Day 30 retention. Set a clear 20% target baseline before starting.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Tell me about a product launch that didn't go as planned.": {
        "core":      ["launch", "failure", "lesson", "retrospective", "outcome", "plan", "product"],
        "important": ["assumption", "user", "feedback", "pivot", "metric", "expectation", "stakeholder"],
        "bonus":     ["pre-mortem", "mvp", "feature flag", "soft launch", "bet", "north star", "accountability"],
        "model_answer": "Describe a real launch with specific failure — missed adoption targets, poor onboarding, wrong problem solved. Explain what assumptions you made that proved wrong and how you found out (data, user feedback, support volume). Cover what you did next: paused, pivoted, iterated, or killed the feature. Show accountability — own the failure, not just the fix. Highlight what process change you made to prevent the same mistake.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 10 — AI/LLM Engineer
    # ══════════════════════════════════════════════════════════════════════════

    "Explain RAG architecture and the trade-offs of different chunking strategies.": {
        "core":      ["rag", "retrieval", "chunk", "embedding", "vector store", "generation", "context"],
        "important": ["fixed size", "semantic", "overlap", "recursive", "sentence", "token limit", "relevance"],
        "bonus":     ["late chunking", "proposition", "parent document retriever", "small to big", "sliding window", "bm25", "hyde"],
        "model_answer": "RAG retrieves relevant documents from a vector store and injects them into the LLM prompt. Chunking strategy greatly affects retrieval quality: fixed-size chunking is simple but splits context mid-sentence. Recursive/semantic chunking respects natural document boundaries. Smaller chunks improve precision but lose context; larger chunks preserve context but reduce precision. Parent-document retrieval (small chunks for search, large for context) balances both. Always evaluate with retrieval recall metrics.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you evaluate the quality of an LLM-powered feature?": {
        "core":      ["evaluation", "metric", "llm", "quality", "hallucination", "faithfulness", "relevance"],
        "important": ["human eval", "a/b test", "golden dataset", "regression", "latency", "cost", "ragas"],
        "bonus":     ["llm judge", "evals", "bleu", "rouge", "semantic similarity", "toxicity", "shadow mode"],
        "model_answer": "Layer evaluations: offline against a golden dataset using automated metrics (faithfulness, answer relevancy via RAGAS or LLM-as-judge), then shadow mode for side-by-side comparison with baseline, then A/B test with production guardrails monitoring hallucination rate, user satisfaction scores, and cost per query. Build a regression suite from real production failure cases to catch regressions on every model update.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Design a production LLM pipeline with latency under 2 seconds.": {
        "core":      ["latency", "streaming", "cache", "pipeline", "optimize", "inference", "production"],
        "important": ["prompt compression", "retrieval", "async", "quantization", "batch", "token", "timeout"],
        "bonus":     ["speculative decoding", "kv cache", "rag parallel", "semantic cache", "tiktoken", "fp16", "vllm"],
        "model_answer": "Stream tokens immediately so perceived latency is low even if total generation takes longer. Cache semantic-similar prompts using a vector cache (GPTCache). Run retrieval and LLM inference in parallel where possible. Compress prompts — remove redundant instructions, use shorter system prompts. Quantize the model (INT8/FP16) for faster inference. Set hard timeouts and fallback to a simpler model if the primary exceeds the budget. Profile end-to-end with distributed tracing.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "What techniques do you use to reduce hallucination in LLM outputs?": {
        "core":      ["hallucination", "grounding", "retrieval", "citation", "fact check", "rag", "constrain"],
        "important": ["temperature", "system prompt", "chain of thought", "verification", "source", "confidence", "guardrail"],
        "bonus":     ["self-consistency", "constitutional ai", "nli", "faithfulness", "semantic entropy", "tool use", "structured output"],
        "model_answer": "Ground the model in retrieved source documents using RAG and require citations in the output. Use structured output (JSON schema) to constrain free-form generation. Lower temperature for factual tasks. Add a self-consistency check — generate multiple responses and check agreement. Add a post-generation verification step using NLI (natural language inference) to check faithfulness against the source. Use guardrail libraries (Guardrails AI, NeMo) to catch and filter hallucinated outputs.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe fine-tuning vs prompt engineering — when do you choose each?": {
        "core":      ["fine-tuning", "prompt engineering", "few-shot", "lora", "instruction", "base model", "tradeoff"],
        "important": ["cost", "latency", "data", "generalization", "overfitting", "domain", "system prompt"],
        "bonus":     ["qlora", "rlhf", "dpo", "peft", "adapter", "chain of thought", "retrieval"],
        "model_answer": "Start with prompt engineering — it's fast, cheap, and requires no training data. Use few-shot examples, chain-of-thought prompting, and clear instructions. Move to fine-tuning when: the task requires consistent style or format the base model can't learn from prompts, you need lower latency by shortening prompts, or you have 100+ high-quality labeled examples. Use LoRA/QLoRA for efficient fine-tuning. Evaluate both approaches on your eval set before committing to fine-tuning.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you handle prompt injection and adversarial inputs?": {
        "core":      ["prompt injection", "adversarial", "sanitize", "guardrail", "input validation", "attack", "security"],
        "important": ["system prompt", "delimiter", "instruction hierarchy", "jailbreak", "filter", "detect", "boundary"],
        "bonus":     ["llm firewall", "constitutional ai", "nemo guardrails", "rebuff", "canary token", "spotlighting", "structured output"],
        "model_answer": "Treat all user input as untrusted data — never interpolate it directly into privileged system prompt sections. Use delimiters and clear role markers to separate instructions from user data (spotlighting). Add a pre-processing layer to detect injection patterns. Validate and constrain outputs with structured schemas. Use a secondary LLM or rule-based classifier as a firewall to evaluate input intent before processing. Log and alert on suspected injection attempts.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 11 — Electrical Engineer
    # ══════════════════════════════════════════════════════════════════════════

    "Explain the difference between AC and DC circuits and real-world applications of each.": {
        "core":      ["ac", "dc", "alternating", "direct", "frequency", "voltage", "current"],
        "important": ["transformer", "rectifier", "inverter", "power supply", "grid", "battery", "sinusoidal"],
        "bonus":     ["rms", "peak voltage", "impedance", "phase angle", "three phase", "harmonics", "power factor"],
        "model_answer": "DC has constant polarity and magnitude, used in batteries, electronics, and EVs. AC alternates polarity sinusoidally and is used for power transmission because transformers can easily step voltage up/down for efficient long-distance transmission. Real-world: home appliances use AC from the grid, while your phone charges using DC after an AC-DC converter.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "What is a PID controller and how would you tune one for a motor control system?": {
        "core":      ["pid", "proportional", "integral", "derivative", "error", "feedback", "control"],
        "important": ["overshoot", "steady state", "gain", "tuning", "ziegler", "nichols", "setpoint"],
        "bonus":     ["transfer function", "bode plot", "stability", "oscillation", "damping", "kp", "ki", "kd"],
        "model_answer": "A PID controller continuously calculates an error value and applies correction using three terms: Proportional reduces error proportionally, Integral eliminates steady-state error over time, Derivative predicts future error to reduce overshoot. For motor tuning: start with P gain until it oscillates, then add D to dampen, then I to remove steady-state error. Ziegler-Nichols method is a systematic approach.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How would you design a power distribution system for a mid-sized industrial facility?": {
        "core":      ["power distribution", "load", "transformer", "switchgear", "protection", "panel", "design"],
        "important": ["demand factor", "power factor", "fault current", "bus bar", "circuit breaker", "grounding", "redundancy"],
        "bonus":     ["single line diagram", "arc flash", "ups", "generator", "harmonic", "pfc", "scada"],
        "model_answer": "Start with a load analysis — sum all equipment loads with diversity and demand factors. Design the single-line diagram from the utility intake transformer through switchgear, distribution panels, and motor control centers. Size cables, circuit breakers, and transformers to handle fault currents with appropriate protection. Include power factor correction, grounding, arc-flash analysis, and a backup generator or UPS for critical loads.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Explain Thevenin's theorem and walk me through solving a circuit using it.": {
        "core":      ["thevenin", "thevenin voltage", "thevenin resistance", "equivalent circuit", "open circuit", "short circuit", "load"],
        "important": ["superposition", "norton", "mesh", "node", "simplify", "voltage divider", "source"],
        "bonus":     ["maximum power transfer", "reciprocity", "two-port", "dependent source", "deactivate", "test current", "equivalent"],
        "model_answer": "Thevenin's theorem states any linear circuit with sources can be replaced by a single voltage source (Vth) in series with a single resistance (Rth). Steps: 1) Remove the load. 2) Calculate Vth = open-circuit voltage across load terminals. 3) Deactivate all independent sources (short voltage sources, open current sources) and calculate Rth. 4) Connect load to Vth and Rth. The simplified circuit makes load analysis straightforward.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe a time you diagnosed and fixed a critical electrical fault under pressure.": {
        "core":      ["fault", "diagnose", "troubleshoot", "pressure", "safety", "isolate", "fix"],
        "important": ["multimeter", "insulation", "earth fault", "short circuit", "overload", "relay", "protection"],
        "bonus":     ["thermal imaging", "power analyzer", "arc", "lockout tagout", "root cause", "preventive", "downtime"],
        "model_answer": "Describe a specific incident with real stakes — a tripped breaker causing production downtime, an intermittent ground fault, or a motor overload. Walk through systematic fault finding: isolate the circuit safely using lockout-tagout, use a multimeter or insulation tester to localize the fault, identify root cause (damaged insulation, overload, water ingress), carry out the repair, test before restoring power. Mention what you did to prevent recurrence.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "What safety protocols do you follow when working with high-voltage systems?": {
        "core":      ["lockout tagout", "ppe", "safety", "high voltage", "isolation", "permit", "grounding"],
        "important": ["arc flash", "insulated", "safe distance", "test before touch", "buddy system", "risk assessment", "training"],
        "bonus":     ["nfpa 70e", "nec", "live line", "ehs", "ppe category", "voltage tester", "interlocking"],
        "model_answer": "Always follow LOTO (Lockout-Tagout): identify energy sources, shut down, isolate, lock and tag, test for zero energy before touching. Wear appropriate PPE for the arc-flash category: insulated gloves, face shield, flame-resistant clothing. Never work on live systems alone — use the buddy system. Perform a risk assessment before every task. Follow NFPA 70E standards for electrical safety in the workplace. Test before touch — always verify de-energized with a calibrated tester.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 12 — Electronics & Communication Engineer
    # ══════════════════════════════════════════════════════════════════════════

    "Explain the difference between amplitude modulation and frequency modulation with use cases.": {
        "core":      ["am", "fm", "amplitude", "frequency", "modulation", "carrier", "signal"],
        "important": ["bandwidth", "noise", "radio", "demodulation", "sidebands", "interference", "broadcast"],
        "bonus":     ["snr", "capture effect", "pre-emphasis", "de-emphasis", "ssb", "dsb", "limiter"],
        "model_answer": "In AM the carrier amplitude varies with the message signal while frequency stays constant. In FM the carrier frequency varies while amplitude stays constant. FM is more immune to noise and has better audio quality, used in music broadcasting. AM has simpler receivers and longer range, used in news/talk radio and aviation. FM requires more bandwidth than AM.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How does OFDM work and why is it used in modern wireless communication standards like 4G and 5G?": {
        "core":      ["ofdm", "subcarrier", "orthogonal", "fft", "multipath", "cyclic prefix", "frequency selective"],
        "important": ["isi", "ifft", "guard interval", "mimo", "channel", "spectral efficiency", "lte"],
        "bonus":     ["ofdma", "sc-fdma", "numerology", "resource block", "qam", "pilot", "channel estimation"],
        "model_answer": "OFDM splits a high-speed data stream into many parallel low-rate subcarriers that are orthogonal to each other, eliminating inter-carrier interference. A cyclic prefix is added to each symbol to combat inter-symbol interference from multipath fading. IFFT/FFT are used for efficient modulation and demodulation. OFDM is used in 4G/5G because it handles frequency-selective fading efficiently, supports MIMO, and allows flexible resource allocation (OFDMA).",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Walk me through the design of a low-noise amplifier for a receiver front end.": {
        "core":      ["lna", "noise figure", "gain", "impedance matching", "s-parameters", "transistor", "rf"],
        "important": ["stability", "linearity", "iip3", "nf", "s11", "s21", "biasing"],
        "bonus":     ["cascode", "feedback", "microstrip", "smith chart", "ads", "cmos", "gaas"],
        "model_answer": "An LNA sits at the front of a receiver to amplify weak signals while adding minimal noise. Design steps: select a transistor with low noise figure at the target frequency. Match the source impedance to the transistor's optimum noise impedance (not always conjugate match). Provide a DC bias point in the active region. Check stability across all frequencies (K > 1, |delta| < 1). Optimize gain-noise figure tradeoff. Simulate with ADS using S-parameters and verify on a bench with a signal analyzer and noise figure meter.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "What is the significance of the Shannon-Hartley theorem in communication system design?": {
        "core":      ["shannon", "channel capacity", "bandwidth", "snr", "bit rate", "noise", "limit"],
        "important": ["hartley", "information theory", "entropy", "modulation", "coding", "theoretical", "bits per second"],
        "bonus":     ["shannon limit", "turbo code", "ldpc", "capacity approaching", "ebno", "spectral efficiency", "channel coding theorem"],
        "model_answer": "The Shannon-Hartley theorem states channel capacity C = B × log2(1 + SNR), where B is bandwidth and SNR is signal-to-noise ratio. It sets the theoretical maximum information rate for a channel with Gaussian noise — no coding scheme can exceed it. In practice, it guides engineers to trade bandwidth for SNR, informs the design of error-correcting codes (LDPC, turbo codes approach the Shannon limit), and explains why doubling bandwidth gains less than doubling SNR at high SNR.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe a project where you designed or tested an RF or communication circuit.": {
        "core":      ["rf", "circuit", "design", "test", "frequency", "antenna", "measure"],
        "important": ["vna", "spectrum analyzer", "s-parameter", "impedance", "matching", "pcb", "simulation"],
        "bonus":     ["em simulation", "cst", "hfss", "coplanar waveguide", "sar", "fcc", "regulatory"],
        "model_answer": "Describe a real project with specific frequencies, components, and tools. Walk through the design phase (schematic, simulation with ADS or similar), PCB layout considerations (trace width, ground plane, shielding), and test methodology (VNA for S-parameters, spectrum analyzer for spurious emissions, noise figure measurement). Highlight challenges — impedance mismatches, unexpected resonances — and how you resolved them.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How would you troubleshoot signal degradation in a long-distance fiber optic link?": {
        "core":      ["fiber", "attenuation", "loss", "otdr", "splice", "connector", "signal"],
        "important": ["dispersion", "chromatic", "pmd", "power budget", "optical amplifier", "edfa", "bit error rate"],
        "bonus":     ["dwdm", "raman", "nonlinear", "polarization", "osnr", "q-factor", "coherent"],
        "model_answer": "Start with an OTDR trace to locate high-loss events — bad splices, damaged connectors, fiber bends, or breaks. Check optical power at each segment and compare to the link budget. If the link is marginal overall, check connector cleanliness and re-inspect splices. For high-speed links, also characterize chromatic and polarization-mode dispersion. If attenuation is within budget but BER is high, check for nonlinear effects or OSNR degradation in amplified DWDM systems.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 13 — Embedded Systems Engineer
    # ══════════════════════════════════════════════════════════════════════════

    "Explain the difference between RTOS and bare-metal programming — when do you choose each?": {
        "core":      ["rtos", "bare metal", "real time", "scheduler", "task", "interrupt", "timing"],
        "important": ["freertos", "preemptive", "cooperative", "latency", "deterministic", "priority", "context switch"],
        "bonus":     ["tick", "semaphore", "mutex", "ipc", "watchdog", "bootloader", "hal", "bsp"],
        "model_answer": "Bare-metal programming runs directly on hardware with no OS — ideal for simple single-task systems with tight timing requirements and very limited memory. RTOS provides task scheduling, timing services, and IPC primitives — choose it when you have multiple concurrent tasks, need priority-based scheduling, or require standardized abstractions. FreeRTOS is popular for microcontrollers with as little as 4KB RAM.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you manage memory constraints in a microcontroller with 32KB of RAM?": {
        "core":      ["memory", "ram", "stack", "heap", "static", "dynamic", "allocation"],
        "important": ["fragmentation", "pool allocator", "global variable", "linker script", "bss", "flash", "sizeof"],
        "bonus":     ["memory map", "mpu", "guard page", "valgrind", "heap profiler", "bit field", "packed struct"],
        "model_answer": "Prefer static allocation over dynamic — no malloc/free to avoid heap fragmentation. Use memory pools for fixed-size allocations. Minimize stack depth by avoiding deep recursion and large local variables. Audit all global variables — they live in RAM permanently. Use the linker map file to see exact RAM usage per module. Enable the MPU to catch stack overflow. Use bit fields and packed structs to compress data structures. Profile with a heap profiler or manual watermark checking.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Walk me through designing a firmware update mechanism for a deployed IoT device.": {
        "core":      ["ota", "firmware update", "bootloader", "partition", "verify", "rollback", "secure"],
        "important": ["signature", "checksum", "dual bank", "download", "apply", "atomic", "recovery"],
        "bonus":     ["delta update", "mcumgr", "coap", "mqtt", "tls", "a/b partition", "secure boot"],
        "model_answer": "Use a dual-bank (A/B) flash layout so the device always has a known-good firmware to fall back to. The bootloader decides which bank to run. OTA updates: download new firmware over TLS, verify integrity with SHA-256 checksum and authenticate with a cryptographic signature before applying. Write to the inactive bank, then swap and reboot. If the new firmware fails to boot or confirm itself healthy within a timeout, the bootloader rolls back to the previous bank automatically.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "What is DMA and how does it improve performance in embedded systems?": {
        "core":      ["dma", "direct memory access", "cpu", "transfer", "peripheral", "interrupt", "bandwidth"],
        "important": ["channel", "circular buffer", "trigger", "cache", "coherency", "latency", "spi", "uart"],
        "bonus":     ["scatter gather", "double buffering", "burst mode", "axi", "ahb", "cache flush", "mpu"],
        "model_answer": "DMA (Direct Memory Access) allows peripherals to transfer data directly to/from RAM without CPU intervention. Instead of the CPU reading each byte from a UART or ADC and writing it to a buffer (wasting cycles), DMA does the transfer in the background while the CPU runs other code. This drastically reduces CPU load for high-throughput data: ADC streaming, SPI display refresh, audio. The CPU gets an interrupt only when the transfer is complete.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe how you debugged a hard-to-reproduce timing issue in an embedded system.": {
        "core":      ["timing", "race condition", "interrupt", "debug", "reproduce", "oscilloscope", "logic analyzer"],
        "important": ["priority", "critical section", "mutex", "volatile", "jitter", "latency", "stack"],
        "bonus":     ["jtag", "swd", "rtt", "segger", "instrumentation", "gpio toggle", "trace"],
        "model_answer": "Describe a real timing bug — e.g., a race condition between ISR and main loop, priority inversion, or a peripheral timing violation. Explain how you made it reproducible (stress test, specific data pattern, temperature). Use a logic analyzer or oscilloscope to measure actual timing. Toggle GPIO pins to measure ISR latency. Identify the root cause (missing volatile qualifier, unprotected shared variable, wrong ISR priority). Explain the fix and how you verified it didn't recur under stress.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you approach writing portable, hardware-agnostic embedded C code?": {
        "core":      ["portable", "hal", "abstraction", "hardware", "driver", "interface", "platform"],
        "important": ["header", "ifdef", "typedef", "stdint", "callback", "struct", "separation"],
        "bonus":     ["cmake", "makefile", "ci", "unit test", "mock", "cmock", "posix"],
        "model_answer": "Define a hardware abstraction layer (HAL) — a set of function prototypes in a header that the application calls. Each platform provides its own implementation file. Use stdint.h types (uint8_t, uint16_t) instead of int/long for portability. Avoid direct register access in application code — wrap it in driver functions. Use #ifdef for platform-specific sections as a last resort. Unit-test business logic on the host machine with mocked HAL functions using CMock or fff.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 14 — VLSI Design Engineer
    # ══════════════════════════════════════════════════════════════════════════

    "Explain the full ASIC design flow from RTL to GDSII.": {
        "core":      ["rtl", "gdsii", "synthesis", "place", "route", "verification", "timing"],
        "important": ["verilog", "systemverilog", "sta", "drc", "lvs", "netlist", "floorplan"],
        "bonus":     ["synopsys", "cadence", "primetime", "innovus", "signoff", "parasitic", "rc extraction"],
        "model_answer": "The ASIC flow starts with RTL design in Verilog/SystemVerilog, followed by simulation for functional verification. Logic synthesis converts RTL to gate-level netlist. Physical design includes floorplanning, placement, clock tree synthesis, and routing. Signoff checks include STA for timing, DRC for design rules, and LVS to verify layout matches schematic. Final output is GDSII sent to the foundry.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "What is setup time and hold time violation — how do you fix each?": {
        "core":      ["setup time", "hold time", "violation", "flip flop", "clock", "data", "timing"],
        "important": ["slack", "critical path", "buffer", "sta", "launch", "capture", "margin"],
        "bonus":     ["clock skew", "uncertainty", "cts", "ecf", "cell sizing", "retiming", "multi-cycle path"],
        "model_answer": "Setup time violation means data doesn't arrive at the flip-flop input before the clock edge — the path is too slow. Fix by: reducing logic depth, upsizing cells, inserting faster cells, or optimizing placement. Hold time violation means data changes too soon after the clock edge — the path is too fast. Fix by: inserting delay buffers, downsizing cells, or adjusting placement. Hold violations are more dangerous — they can't be fixed by slowing the clock and must be addressed in physical design.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Walk me through designing a low-power flip-flop for a battery-powered SoC.": {
        "core":      ["flip flop", "power", "leakage", "dynamic power", "clock gating", "transistor", "design"],
        "important": ["multi-threshold", "svt", "hvt", "lvt", "sleep mode", "power gating", "state retention"],
        "bonus":     ["pulse triggered", "sense amplifier", "adiabatic", "voltage scaling", "dvfs", "mtcmos", "ballistic"],
        "model_answer": "Reduce dynamic power by clock gating to prevent unnecessary toggling — the biggest power win. Use high-Vt (HVT) cells in non-critical paths to reduce leakage. For state retention during sleep, use retention flip-flops (shadow latch) so state is preserved while the main domain is power-gated. Consider multi-Vt cell mixing: LVT on critical paths for speed, HVT elsewhere for leakage reduction. Evaluate power-area-timing tradeoff using Liberty timing models.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Explain clock domain crossing and the techniques used to handle it safely.": {
        "core":      ["clock domain crossing", "cdc", "metastability", "synchronizer", "two flop", "async", "fifo"],
        "important": ["MTBF", "glitch", "gray code", "handshake", "enable", "capture", "synchronization"],
        "bonus":     ["four phase handshake", "spyglass", "cdc lint", "reset synchronizer", "pulse synchronizer", "formality", "jitter"],
        "model_answer": "When signals cross between different clock domains, metastability can occur — the flip-flop output is undefined for an unpredictable time. The standard fix for single-bit signals is a two-flop synchronizer (two DFF in series in the destination domain). For multi-bit data use an asynchronous FIFO with Gray-coded pointers so only one bit changes per transition. For handshaking, use a four-phase (request-acknowledge) protocol. Use CDC lint tools (SpyGlass CDC) to catch violations automatically.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe a time you found a critical bug during verification. What was your process?": {
        "core":      ["verification", "bug", "simulation", "testbench", "assertion", "coverage", "debug"],
        "important": ["waveform", "uvm", "svt", "functional coverage", "corner case", "regression", "root cause"],
        "bonus":     ["formal verification", "cadence", "questa", "vcs", "constrained random", "bind", "checker"],
        "model_answer": "Describe a real verification bug — protocol violation, race condition, overflow, or uninitialized state. Walk through how you found it: failing assertion, low coverage hole, random test hit. Explain how you isolated it: minimize the failing test case, examine waveforms, add targeted assertions. Show how you determined root cause in RTL. Describe the fix and the directed test you added to regression to prevent reintroduction.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "What is the difference between static timing analysis and dynamic simulation?": {
        "core":      ["sta", "static timing analysis", "dynamic simulation", "timing", "path", "propagation", "constraint"],
        "important": ["sdf", "setup", "hold", "clock", "waveform", "testbench", "functional"],
        "bonus":     ["primetime", "tempus", "gate level simulation", "back annotation", "x propagation", "multicycle", "false path"],
        "model_answer": "STA mathematically analyzes all timing paths in the design exhaustively without simulating actual input vectors — it finds all setup and hold violations across millions of paths quickly. Dynamic simulation applies real input patterns and propagates signals through the circuit over time — it verifies functional correctness and is used for gate-level simulation with back-annotated delays (SDF). STA is faster and catches all timing issues; dynamic simulation is more thorough for functional correctness and is essential for verifying power-on behavior and X-propagation.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 15 — HR Manager
    # ══════════════════════════════════════════════════════════════════════════

    "How do you design an onboarding program that reduces first-year attrition?": {
        "core":      ["onboarding", "attrition", "retention", "orientation", "culture", "mentor", "integration"],
        "important": ["buddy system", "30 60 90", "feedback", "engagement", "expectation", "training", "manager"],
        "bonus":     ["preboarding", "pulse survey", "kpi", "offboarding", "exit interview", "employer brand", "esat"],
        "model_answer": "Effective onboarding starts before day one with preboarding — sending welcome kits and access. Week one covers culture and team introductions. Assign a buddy for informal guidance. Use a 30-60-90 day plan with clear milestones. Check in regularly with pulse surveys. Key driver of retention is the manager relationship — train managers on check-in cadence and early feedback.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe how you handled a serious conflict between two senior employees.": {
        "core":      ["conflict", "mediation", "senior", "resolve", "neutral", "communication", "outcome"],
        "important": ["listen", "empathy", "separate", "confidential", "hr policy", "escalate", "document"],
        "bonus":     ["facilitation", "arbitration", "performance", "coaching", "culture", "legal", "hr business partner"],
        "model_answer": "Describe a real conflict with stakes — two senior managers with overlapping scope, differing leadership styles affecting team morale. Walk through your approach: meet each party separately to hear their perspective without judgment, identify the common ground and business impact, facilitate a joint conversation focused on professional behavior and shared goals, set clear expectations and document agreements. Explain the outcome and any structural changes made to prevent recurrence.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you measure the effectiveness of a training and development program?": {
        "core":      ["training", "effectiveness", "measurement", "kpi", "outcome", "evaluate", "learning"],
        "important": ["kirkpatrick", "reaction", "learning", "behavior", "result", "pre-test", "post-test"],
        "bonus":     ["roi", "nps", "lms", "competency", "360 feedback", "retention rate", "skill gap"],
        "model_answer": "Use the Kirkpatrick model: Level 1 — participant satisfaction (post-training survey), Level 2 — learning (pre/post knowledge assessment), Level 3 — behavior change (manager feedback 30-90 days post-training, observed on the job), Level 4 — business results (productivity metrics, error rates, time-to-proficiency). Calculate ROI by comparing business improvement to training cost. Track skill gap closure over time via LMS data and competency assessments.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Walk me through your approach to designing a compensation and benefits structure.": {
        "core":      ["compensation", "benefits", "salary", "benchmark", "equity", "band", "structure"],
        "important": ["market data", "job level", "grade", "total rewards", "variable pay", "bonus", "retention"],
        "bonus":     ["radford", "mercer", "pay equity", "geographic differential", "esop", "ltip", "cafeteria plan"],
        "model_answer": "Start with a job architecture — define levels and families. Benchmark against market data (Radford, Mercer) for comparable roles. Set pay bands at your desired percentile (e.g., 50th for base, 75th for total comp for competitive roles). Design variable pay — bonus tied to company and individual performance. Ensure internal equity: run a pay equity analysis. Build a flexible benefits package. Review compensation bands annually against market movement.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Tell me about a time you had to implement an unpopular HR policy. How did you manage it?": {
        "core":      ["unpopular", "policy", "implement", "change", "communicate", "resistance", "manage"],
        "important": ["stakeholder", "transparency", "rationale", "empathy", "feedback", "leadership", "rollout"],
        "bonus":     ["change management", "adkar", "town hall", "faq", "middle management", "champion", "kotter"],
        "model_answer": "Describe a specific unpopular policy — mandatory return-to-office, removal of a benefit, or a performance improvement process. Explain how you built the business case, got leadership alignment, and planned the communication. Lead with the 'why' in clear, honest terms. Create channels for feedback. Acknowledge concerns without reversing the decision. Equip managers to handle the conversations. Monitor sentiment with pulse surveys after rollout and report back on outcomes.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you ensure diversity, equity, and inclusion in your hiring process?": {
        "core":      ["diversity", "equity", "inclusion", "dei", "bias", "structured", "hiring"],
        "important": ["job description", "diverse panel", "blind review", "rubric", "sourcing", "inclusion", "underrepresented"],
        "bonus":     ["hbcu", "affinity group", "intersectionality", "ats", "anonymization", "pay equity", "psychological safety"],
        "model_answer": "Start with inclusive job descriptions — remove gendered language and unnecessary requirements using tools like Textio. Diversify sourcing: post on HBCU job boards, affinity networks, and diverse professional communities. Use structured interviews with standardized questions and a scoring rubric so all candidates are evaluated on the same criteria. Include diverse interview panels. Track DEI funnel metrics at each hiring stage to identify drop-off points. Address pay equity before extending offers.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 16 — Business Analyst
    # ══════════════════════════════════════════════════════════════════════════

    "Walk me through how you gather and document business requirements from stakeholders.": {
        "core":      ["requirements", "stakeholder", "interview", "workshop", "user story", "acceptance criteria", "brd"],
        "important": ["use case", "gap analysis", "as-is", "to-be", "moscow", "prioritization", "sign-off"],
        "bonus":     ["bpmn", "uml", "wireframe", "prototype", "traceability matrix", "epics", "backlog"],
        "model_answer": "Start with stakeholder identification and interviews to understand business goals. Run workshops to elicit functional and non-functional requirements. Document using user stories with acceptance criteria. Validate against the as-is process to identify gaps. Prioritize using MoSCoW. Get formal sign-off before development begins. Maintain a traceability matrix linking requirements to test cases.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you prioritize requirements when stakeholders have conflicting needs?": {
        "core":      ["prioritize", "conflict", "stakeholder", "negotiation", "trade-off", "moscow", "value"],
        "important": ["business value", "effort", "dependency", "sponsor", "escalate", "compromise", "consensus"],
        "bonus":     ["weighted scoring", "political", "cost of delay", "opportunity cost", "rice", "kano", "executive"],
        "model_answer": "First understand each stakeholder's underlying business goal — not just their stated requirement. Use a scoring framework (MoSCoW or weighted scoring) with agreed-upon criteria: business value, strategic alignment, customer impact, cost and effort. Present the trade-offs transparently in a prioritization workshop so all stakeholders see the full picture. When consensus is impossible, escalate to a project sponsor for a final decision. Document the decision and rationale.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe how you would model an as-is vs to-be business process using BPMN.": {
        "core":      ["bpmn", "as-is", "to-be", "process", "swimlane", "flow", "model"],
        "important": ["event", "gateway", "task", "subprocess", "pool", "lane", "artifact"],
        "bonus":     ["xor gateway", "parallel gateway", "message flow", "escalation", "loop", "visio", "bizagi"],
        "model_answer": "Start by documenting the current (as-is) process: interview process participants, observe the work, and create a BPMN diagram with swimlanes per role, tasks, gateways for decision points, and events for triggers and end states. Identify pain points: delays, handoff failures, manual steps. Design the to-be process that eliminates waste and automates where feasible. Present both side-by-side to stakeholders to validate the improvement and get buy-in before implementation.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you validate that a delivered solution actually meets the original business need?": {
        "core":      ["validate", "acceptance testing", "business need", "requirement", "uat", "criteria", "verify"],
        "important": ["test case", "scenario", "stakeholder", "sign-off", "defect", "regression", "traceability"],
        "bonus":     ["kpi", "baseline", "metric", "post-implementation", "benefits realization", "feedback loop", "survey"],
        "model_answer": "Trace every requirement back to its acceptance criteria in the traceability matrix. Run UAT with real business users against scripted test scenarios that mirror actual work. Confirm that all acceptance criteria pass before sign-off. After go-live, measure the KPIs defined in the original business case — did cycle time reduce, error rate drop, or revenue increase as expected? Run a post-implementation review at 30/60/90 days to confirm benefits are being realized.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Tell me about a project where requirements changed mid-way. How did you handle it?": {
        "core":      ["change", "requirements", "scope", "manage", "impact", "communicate", "adapt"],
        "important": ["change control", "scope creep", "timeline", "stakeholder", "renegotiate", "document", "agile"],
        "bonus":     ["change request", "impact analysis", "baseline", "sprint", "backlog", "burndown", "tradeoff"],
        "model_answer": "Describe a real project where a regulatory change, leadership decision, or new discovery changed requirements mid-flight. Explain how you ran an impact analysis (scope, timeline, cost, risk), documented the change formally through a change control process, communicated the options clearly to the sponsor (absorb within scope, adjust timeline, reduce scope, or increase budget), and updated the traceability matrix and project plan. Emphasize that you kept everyone aligned rather than silently absorbing scope creep.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "What KPIs would you define to measure the success of a new CRM implementation?": {
        "core":      ["kpi", "crm", "metric", "adoption", "data quality", "sales", "success"],
        "important": ["lead conversion", "pipeline", "user adoption", "data completeness", "customer satisfaction", "response time", "revenue"],
        "bonus":     ["churn", "nps", "customer lifetime value", "roi", "time to close", "activity logging", "forecast accuracy"],
        "model_answer": "Define KPIs across four dimensions: Adoption (% of users logging in weekly, % of activities recorded in CRM vs email), Data Quality (% of records with complete contact data, duplicate rate), Sales Performance (lead-to-opportunity conversion rate, average deal size, time-to-close), and Business Outcomes (revenue growth, customer retention rate, forecast accuracy). Set baselines before go-live and measure at 30, 60, and 90 days post-implementation.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 17 — Sales & Business Development
    # ══════════════════════════════════════════════════════════════════════════

    "Walk me through your end-to-end sales process from lead generation to closing.": {
        "core":      ["lead", "prospect", "qualification", "demo", "proposal", "close", "pipeline"],
        "important": ["icp", "discovery", "objection", "follow-up", "crm", "conversion", "quota"],
        "bonus":     ["bant", "meddic", "spin", "challenger", "nurture", "sequence", "account executive"],
        "model_answer": "Start with lead generation through outbound prospecting and inbound marketing. Qualify leads against ICP using BANT or MEDDIC. Run discovery calls to understand pain points. Present a tailored demo. Send a proposal addressing specific objections. Follow up consistently. Handle objections with value reframing. Close with urgency — time-limited offer or executive sponsor involvement.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you handle a prospect who says your product is too expensive?": {
        "core":      ["objection", "price", "value", "roi", "justify", "expensive", "handle"],
        "important": ["reframe", "cost of inaction", "discovery", "budget", "champion", "negotiate", "comparison"],
        "bonus":     ["total cost of ownership", "payback period", "pilot", "risk reversal", "case study", "executive", "defer"],
        "model_answer": "Acknowledge the concern without discounting immediately. Ask 'too expensive compared to what?' to understand the real objection — is it budget, ROI doubt, or competitive pricing? Reframe around cost of inaction or cost of the alternative. Quantify ROI using the prospect's own numbers from discovery. If budget is the real issue, explore phased implementation, flexible payment terms, or a pilot. Discount only as a last resort with a concession in return.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe how you would build a go-to-market strategy for a new B2B SaaS product.": {
        "core":      ["go-to-market", "gtm", "icp", "positioning", "channel", "pricing", "launch"],
        "important": ["buyer persona", "value proposition", "sales motion", "marketing", "pilot", "competitive", "revenue"],
        "bonus":     ["product-led growth", "plg", "land and expand", "account-based marketing", "abm", "tam", "segment"],
        "model_answer": "Define ICP and buyer personas. Craft differentiated positioning against alternatives. Choose a sales motion: product-led growth for low ACV products (free trial, self-serve), or sales-led for high ACV enterprise deals. Set pricing based on value metric and competitive benchmarks. Identify channels: inbound (content, SEO), outbound (SDR sequences), partnerships. Launch with design partners for early validation. Define success metrics: pilot conversion rate, time-to-value, logo ARR in 90 days.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Tell me about the largest deal you closed. What made the difference?": {
        "core":      ["deal", "close", "large", "champion", "executive", "value", "win"],
        "important": ["stakeholder", "negotiation", "competitive", "proposal", "timeline", "relationship", "differentiation"],
        "bonus":     ["meddic", "economic buyer", "multi-threaded", "procurement", "legal", "risk", "urgency"],
        "model_answer": "Describe a specific large deal with deal size, timeline, and stakeholders involved. Explain what made it complex — multiple decision makers, competitive displacement, long procurement cycle. Cover how you built a multi-threaded account (champion + economic buyer + end users), differentiated your solution, navigated procurement and legal, and created urgency to close. Attribute success to specific actions, not luck. Mention what you learned about enterprise selling.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you identify and qualify high-value leads in a competitive market?": {
        "core":      ["qualify", "lead", "icp", "high value", "intent", "signal", "prospect"],
        "important": ["firmographic", "technographic", "trigger", "budget", "authority", "need", "timing"],
        "bonus":     ["intent data", "g2", "bombora", "account scoring", "sequencing", "sdra", "abm"],
        "model_answer": "Start with a tightly defined ICP: company size, industry, tech stack, growth signals, and org structure. Use intent data (Bombora, G2 buyer intent) to identify accounts actively researching your category. Layer in trigger events: hiring for roles your product supports, funding rounds, new leadership. Score accounts by ICP fit and intent level. Qualify using BANT or MEDDIC in the first call — disqualify early if no budget, authority, need, or timeline.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe a time you lost a major deal. What did you learn from it?": {
        "core":      ["loss", "deal", "learn", "analyze", "competitive", "reason", "outcome"],
        "important": ["win/loss", "debrief", "champion", "budget", "timing", "objection", "process"],
        "bonus":     ["loss analysis", "meddic gap", "multi-thread", "economic buyer", "discovery miss", "pivot", "forecast"],
        "model_answer": "Describe a specific loss with stakes and context. Be honest about what went wrong — you lost the economic buyer, a competitor on-site demo outperformed yours, you didn't multi-thread the account, or you missed a key requirement in discovery. Explain how you found out the real reason (candid loss debrief with the prospect or champion). Describe what you changed in your process as a result — a new qualification question, earlier executive involvement, a stronger demo flow.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 18 — Content & Marketing Manager
    # ══════════════════════════════════════════════════════════════════════════

    "How do you build a content strategy that drives organic growth and brand awareness?": {
        "core":      ["content", "seo", "keyword", "audience", "organic", "brand", "strategy"],
        "important": ["pillar", "cluster", "backlink", "traffic", "engagement", "funnel", "editorial calendar"],
        "bonus":     ["topical authority", "serp", "e-e-a-t", "distribution", "repurposing", "analytics", "ga4"],
        "model_answer": "Start with audience research and keyword research to understand what your ICP searches for. Build a pillar-cluster content model — one comprehensive pillar page supported by cluster articles. Optimize every piece for on-page SEO. Build distribution channels — email, social, community. Measure organic traffic, keyword rankings, and conversion rate monthly. Repurpose top content across formats.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Walk me through how you measure the ROI of a content marketing campaign.": {
        "core":      ["roi", "content", "measure", "metric", "revenue", "attribution", "conversion"],
        "important": ["traffic", "lead", "mql", "pipeline", "cac", "ltv", "cost"],
        "bonus":     ["multi-touch attribution", "first touch", "last touch", "influenced revenue", "ga4", "utm", "incrementality"],
        "model_answer": "Define the campaign goal upfront — brand awareness, lead generation, or pipeline acceleration. Track the full funnel: impressions → clicks → leads → MQLs → opportunities → revenue. Calculate ROI = (Revenue Attributed - Campaign Cost) / Campaign Cost. Use UTM parameters for traffic attribution. For awareness campaigns use share of voice and branded search lift. Use multi-touch attribution to credit content that assisted (not just closed) deals. Compare to pre-campaign baseline.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe a campaign you ran that significantly exceeded its targets. What drove success?": {
        "core":      ["campaign", "target", "exceed", "success", "result", "driver", "metric"],
        "important": ["audience", "channel", "message", "creative", "timing", "distribution", "iteration"],
        "bonus":     ["viral", "pr", "influencer", "a/b test", "personalization", "segmentation", "ctr"],
        "model_answer": "Describe a real campaign with specific targets and results — e.g., targeted 500 leads, achieved 1,200. Explain what you got right: a precisely targeted audience, a compelling value proposition, the right channel mix, and data-driven iteration during the campaign. Highlight what surprised you. Attribute success to specific decisions, not just luck. Mention what you replicated in future campaigns based on what worked.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you approach SEO content creation without sacrificing readability?": {
        "core":      ["seo", "keyword", "readability", "search intent", "on-page", "title", "heading"],
        "important": ["meta description", "natural language", "user first", "tfidf", "lsi", "internal link", "structure"],
        "bonus":     ["e-e-a-t", "featured snippet", "schema", "faq", "content score", "surfer seo", "hemingway"],
        "model_answer": "Start with search intent — understand whether the query is informational, navigational, or transactional and match the content format. Write for the reader first: clear headings, short paragraphs, plain language. Integrate keywords naturally — in the title, first paragraph, subheadings, and throughout the body without stuffing. Use internal links to related content. Add structured data for featured snippet opportunities. Review content score tools (Surfer SEO) for coverage gaps, but override their suggestions when they hurt readability.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Tell me about a time a campaign underperformed. What did you do?": {
        "core":      ["underperform", "campaign", "analyze", "diagnose", "pivot", "learn", "action"],
        "important": ["metric", "hypothesis", "audience", "message", "channel", "creative", "budget"],
        "bonus":     ["a/b test", "post-mortem", "attribution", "segmentation", "funnel drop", "cpam", "ctr"],
        "model_answer": "Describe a specific campaign that missed its targets — poor click-through rate, low conversion, high CPL. Walk through how you diagnosed the failure: funnel analysis to find the drop-off stage, audience mismatch, messaging that didn't resonate, or wrong channel. Explain what you changed mid-campaign (new creative, audience refinement, channel reallocation) or what you documented for next time. Show accountability — own the failure and demonstrate what you learned.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you build and manage a content calendar across multiple channels?": {
        "core":      ["content calendar", "channel", "plan", "schedule", "editorial", "publish", "manage"],
        "important": ["frequency", "theme", "repurpose", "social media", "email", "blog", "coordination"],
        "bonus":     ["asana", "notion", "airtable", "automation", "content mix", "evergreen", "seasonal"],
        "model_answer": "Start with a quarterly content strategy tied to business goals and campaigns. Break it into monthly themes, then weekly content across channels. Use a shared tool (Notion, Airtable, or Asana) visible to all stakeholders. Plan repurposing upfront — one pillar blog post becomes social snippets, an email, and a LinkedIn article. Assign owners, deadlines, and approval workflows. Review performance monthly and adjust the calendar based on what's driving results. Keep 20% of slots open for reactive content.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 19 — HR Behavioural Round
    # ══════════════════════════════════════════════════════════════════════════
# ══════════════════════════════════════════════════════════════════════════
    # ROLE 19 — HR Behavioural Round (UPDATED FOR DEVELOPERS)
    # ══════════════════════════════════════════════════════════════════════════
    "Tell me about yourself — walk me through your background and what brought you here.": {
        "core":      ["experience", "background", "skill", "role", "career", "developer", "engineer"],
        "important": ["achievement", "project", "team", "built", "stack", "learned", "opportunity"],
        "bonus":     ["impact", "metric", "architecture", "value", "mission", "culture", "passion"],
        "model_answer": "A strong answer follows a structured narrative: present role and key skills, past experience with specific achievements, and why this role excites you. Quantify impact where possible. Keep it under 2 minutes. Connect your background directly to what this role needs.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },
    "Where do you see yourself in 5 years and how does this role fit into that plan?": {
        "core":      ["senior", "lead", "growth", "ownership", "plan", "role", "develop"],
        "important": ["architecture", "system design", "leadership", "company", "projects", "scale", "learn"],
        "bonus":     ["mentoring", "mentor", "impact", "expertise", "value", "vision", "track"],
        "model_answer": "Show ambition balanced with realism. Connect the 5-year goal to a clear progression path — e.g., senior role, team leadership, domain expertise. Explain how this specific role and company accelerates that path. Avoid vague answers ('I want to grow').",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },
    "Describe a situation where you had to work with a difficult team member. What did you do?": {
        "core":      ["conflict", "team", "communication", "resolve", "listen", "empathy", "understand"],
        "important": ["situation", "action", "result", "1-on-1", "feedback", "manager", "compromise"],
        "bonus":     ["workflow", "perspective", "accountability", "trust", "outcome", "growth", "collaboration"],
        "model_answer": "Use the STAR method. Describe the specific conflict objectively. Explain how you initiated a private one-on-one conversation to understand their perspective. Show empathy and focus on the shared goal. Describe concrete actions taken — compromise, role clarity, escalation if needed. End with the positive outcome and what you learned.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },
    "Tell me about a time you failed at something important. What did you learn?": {
        "core":      ["failure", "learn", "mistake", "accountability", "responsibility", "growth", "fix"],
        "important": ["specific", "honest", "action", "impact", "recover", "change", "edge case"],
        "bonus":     ["resilience", "self-awareness", "process", "testing", "feedback", "iterate", "prevent"],
        "model_answer": "Choose a real, significant failure — not a disguised strength. Be specific about what went wrong and own your role in it without blaming others. Explain the impact clearly. Show genuine reflection: what you misunderstood, assumed, or overlooked. Describe the concrete change you made to your approach as a result.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },
    "Describe a time you had to manage multiple deadlines simultaneously. How did you cope?": {
        "core":      ["deadline", "prioritize", "priority", "manage", "organize", "deliver", "time"],
        "important": ["trade-off", "communicate", "stakeholder", "plan", "focus", "delegate", "expectations"],
        "bonus":     ["calendar", "block", "agile", "buffer", "quality", "sprint", "critical path"],
        "model_answer": "Describe a real high-pressure period with specific competing deadlines. Explain how you assessed priority (urgency × impact), communicated early with stakeholders about constraints, negotiated timelines where possible, and delegated where appropriate. Show that you used a system — not just willpower — to stay organized.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },
    "Why do you want to leave your current company and what are you looking for next?": {
        "core":      ["leave", "reason", "next", "looking", "opportunity", "growth", "challenge"],
        "important": ["positive", "honest", "culture", "role", "impact", "career", "scale"],
        "bonus":     ["values", "mission", "team", "complexity", "learning", "distributed systems", "ownership"],
        "model_answer": "Answer in two parts: a brief, professional, and honest reason for leaving (focus on what you're moving toward, not running from), and a clear, specific picture of what you want next that connects directly to this role. Never badmouth a former employer.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    }, 
    # ══════════════════════════════════════════════════════════════════════════
    # ROLE 20 — Operations Manager
    # ══════════════════════════════════════════════════════════════════════════

    "How do you identify and eliminate bottlenecks in an operational workflow?": {
        "core":      ["bottleneck", "workflow", "process", "analysis", "throughput", "efficiency", "map"],
        "important": ["value stream", "lean", "waste", "cycle time", "takt time", "kpi", "root cause"],
        "bonus":     ["six sigma", "dmaic", "kaizen", "5 whys", "fishbone", "oee", "pareto"],
        "model_answer": "Start by mapping the end-to-end workflow and measuring cycle time at each step. The slowest step is your bottleneck. Use the 5 Whys to find root cause — it's rarely the obvious one. Apply lean principles to eliminate waste: remove non-value-adding steps, parallelize where possible, and add capacity to the constraint. Measure throughput improvement after each change.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Walk me through how you would implement a lean or Six Sigma improvement project.": {
        "core":      ["lean", "six sigma", "dmaic", "define", "measure", "analyze", "improve", "control"],
        "important": ["project charter", "voice of customer", "baseline", "root cause", "pilot", "control plan", "sustain"],
        "bonus":     ["sipoc", "voc", "fmea", "control chart", "sigma level", "black belt", "kaizen event"],
        "model_answer": "Follow the DMAIC framework: Define — write a project charter with scope, goal, and team. Measure — collect baseline process data and calculate current sigma level. Analyze — use fishbone, 5 Whys, and Pareto to identify root causes. Improve — design and pilot solutions, measure impact. Control — implement a control plan (control charts, SOPs, owner assignments) to sustain gains. Engage the frontline team throughout — they know where waste lives.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Describe a time you had to manage a major operational crisis. What was your approach?": {
        "core":      ["crisis", "operations", "manage", "response", "team", "communicate", "resolve"],
        "important": ["triage", "stakeholder", "escalate", "timeline", "decision", "resource", "recovery"],
        "bonus":     ["war room", "incident command", "postmortem", "sla", "contingency", "vendor", "communication cadence"],
        "model_answer": "Describe a specific crisis with real operational impact — a supply chain failure, system outage affecting operations, or a safety incident. Walk through your immediate response: assess scope and impact, convene the right people, establish a clear command structure, communicate status to leadership at a regular cadence. Explain how you made decisions under uncertainty. Describe the recovery steps and the postmortem process to prevent recurrence.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you build KPIs and dashboards to monitor operational health in real time?": {
        "core":      ["kpi", "dashboard", "real time", "metric", "operational", "monitor", "alert"],
        "important": ["leading indicator", "lagging indicator", "throughput", "quality", "sla", "trend", "baseline"],
        "bonus":     ["power bi", "tableau", "sql", "data warehouse", "anomaly detection", "drill down", "stakeholder"],
        "model_answer": "Start with operational goals — what decisions do the metrics need to support? Define a small set of leading indicators (input metrics you can act on) and lagging indicators (outcomes). Build dashboards at three levels: executive (outcome KPIs), manager (process KPIs), and operator (task-level metrics). Automate data pipelines to refresh in real time. Set alert thresholds on critical metrics. Review with the team weekly; review dashboard relevance quarterly — kill metrics nobody acts on.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "Tell me about a process improvement you led that saved significant time or cost.": {
        "core":      ["process improvement", "save", "time", "cost", "lead", "result", "efficiency"],
        "important": ["baseline", "measure", "automate", "eliminate", "reduce", "team", "stakeholder"],
        "bonus":     ["roi", "payback", "lean", "rpa", "kaizen", "headcount", "annualized saving"],
        "model_answer": "Describe a specific improvement with measurable before/after numbers — e.g., reduced a manual reconciliation process from 8 hours to 30 minutes by automating data extraction and adding validation rules. Explain how you identified the opportunity (process mapping, employee feedback, time studies), got buy-in, designed and tested the solution, and rolled it out. Quantify the saving: hours per week, cost per year, headcount redeployed. Show it was sustained with controls, not a one-time fix.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

    "How do you manage vendor relationships and ensure SLA compliance?": {
        "core":      ["vendor", "sla", "compliance", "relationship", "contract", "performance", "manage"],
        "important": ["kpi", "review", "escalate", "penalty", "renewal", "sourcing", "communication"],
        "bonus":     ["scorecard", "qbr", "rfp", "preferred vendor", "dual sourcing", "risk", "contingency"],
        "model_answer": "Establish clear SLAs and KPIs at contract stage — not after onboarding. Run regular performance reviews (monthly scorecard, quarterly business review) so vendors know they're being measured. Build escalation paths before you need them. When SLAs are missed, follow the contract process: formal notice, root cause analysis from the vendor, corrective action plan with timeline. For strategic vendors, invest in the relationship — they should see you as a priority customer. Maintain at least one backup vendor for critical services.",
        "verdict_map": {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}
    },

}


# ─────────────────────────────────────────────────────────────────────────────
# EVALUATOR ENGINE
# ─────────────────────────────────────────────────────────────────────────────

def _normalize(text: str) -> str:
    """Lowercase, remove punctuation, normalize whitespace."""
    text = text.lower()
    text = re.sub(r"[^\w\s]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def _count_keywords(answer_norm: str, keywords: list) -> int:
    """Count how many keywords appear in the normalized answer."""
    found = 0
    for kw in keywords:
        kw_norm = _normalize(kw)
        # Match whole word or phrase
        pattern = r"\b" + re.escape(kw_norm) + r"\b"
        if re.search(pattern, answer_norm):
            found += 1
    return found


def _get_verdict(score: float, verdict_map: dict) -> str:
    thresholds = sorted(verdict_map.keys(), reverse=True)
    for threshold in thresholds:
        if score >= threshold:
            return verdict_map[threshold]
    return "No Hire"


def evaluate_by_keywords(question_text: str, answer_text: str) -> dict:
    """
    Evaluate an answer using keyword matching.
    Returns same structure as Grok evaluator for drop-in compatibility.
    """
    if question_text not in KEYWORD_BANK:
        logger.warning("No keyword bank entry for: %s", question_text[:60])
        return None   # caller falls back to Grok

    data        = KEYWORD_BANK[question_text]
    answer_norm = _normalize(answer_text)

    if not answer_norm or len(answer_norm.split()) < 3:
        return {
            "technical_score":      1.0,
            "communication_score":  1.0,
            "overall_score":        1.0,
            "strengths":            [],
            "improvements":         ["Answer was too short or blank. Please provide a detailed response."],
            "model_answer":         data.get("model_answer", ""),
            "soft_skills_feedback": "No answer detected.",
            "verdict":              "No Hire",
            "evaluation_method":    "keyword",
        }

    core_found      = _count_keywords(answer_norm, data["core"])
    important_found = _count_keywords(answer_norm, data["important"])
    bonus_found     = _count_keywords(answer_norm, data["bonus"])

    core_total      = len(data["core"])
    important_total = len(data["important"])
    bonus_total     = len(data["bonus"])

    # Weighted score: core=60%, important=30%, bonus=10%
    core_score      = (core_found      / core_total)      * 6.0 if core_total      else 0
    important_score = (important_found / important_total) * 3.0 if important_total else 0
    bonus_score     = (bonus_found     / bonus_total)     * 1.0 if bonus_total     else 0

    technical_score = round(min(10.0, core_score + important_score + bonus_score), 1)

    # Communication score based on answer length and structure
    word_count = len(answer_norm.split())
    if word_count >= 80:
        comm_score = 9.0
    elif word_count >= 50:
        comm_score = 7.5
    elif word_count >= 30:
        comm_score = 6.0
    elif word_count >= 15:
        comm_score = 4.0
    else:
        comm_score = 2.0

    # Bonus for structured communication
    structure_markers = ["first", "second", "third", "for example", "such as",
                         "because", "however", "therefore", "in contrast", "specifically"]
    structure_count = sum(1 for m in structure_markers if m in answer_norm)
    comm_score = round(min(10.0, comm_score + (structure_count * 0.2)), 1)

    overall_score = round((technical_score * 0.6) + (comm_score * 0.4), 1)

    # Build strengths list
    strengths = []
    if core_found >= core_total * 0.7:
        strengths.append("Covered all core concepts accurately")
    if important_found >= important_total * 0.5:
        strengths.append("Demonstrated good depth with supporting concepts")
    if bonus_found > 0:
        strengths.append("Showed advanced knowledge beyond the basics")
    if word_count >= 50:
        strengths.append("Gave a detailed and well-structured answer")
    if not strengths:
        strengths.append("Made an attempt to answer the question")

    # Build improvements list
    improvements = []
    missing_core = [kw for kw in data["core"]
                    if not re.search(r"\b" + re.escape(_normalize(kw)) + r"\b", answer_norm)]
    if missing_core:
        improvements.append(f"Missing key concepts: {', '.join(missing_core[:3])}")
    if word_count < 40:
        improvements.append("Provide a more detailed explanation with examples")
    if structure_count == 0:
        improvements.append("Structure your answer with clear points — use 'first, second, for example'")
    if bonus_found == 0:
        improvements.append("Demonstrate deeper expertise by mentioning advanced concepts")
    if not improvements:
        improvements.append("Consider adding more real-world examples to strengthen your answer")

    verdict = _get_verdict(overall_score, data.get("verdict_map",
                           {9: "Strong Hire", 7: "Hire", 5: "Maybe", 0: "No Hire"}))

    return {
        "technical_score":      technical_score,
        "communication_score":  comm_score,
        "overall_score":        overall_score,
        "strengths":            strengths[:3],
        "improvements":         improvements[:3],
        "model_answer":         data.get("model_answer", ""),
        "soft_skills_feedback": f"Answer covered {core_found}/{core_total} core concepts and {important_found}/{important_total} supporting concepts.",
        "verdict":              verdict,
        "evaluation_method":    "keyword",
    }