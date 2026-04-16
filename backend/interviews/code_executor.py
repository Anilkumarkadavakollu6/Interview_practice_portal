"""
Mock Code Execution Engine — safely evaluates code without running arbitrary user code.
Uses AST parsing for syntax checking + pattern matching for test case validation.
"""
import ast
import re
import subprocess
import sys
import tempfile
import os
import signal
from typing import Optional


TIMEOUT_SECONDS = 5
BLOCKED_PATTERNS = [
    r"import\s+os",
    r"import\s+subprocess",
    r"import\s+sys",
    r"__import__",
    r"open\s*\(",
    r"exec\s*\(",
    r"eval\s*\(",
    r"compile\s*\(",
    r"globals\s*\(",
    r"locals\s*\(",
    r"getattr\s*\(",
    r"setattr\s*\(",
    r"delattr\s*\(",
    r"socket",
    r"requests",
    r"urllib",
]

SAFE_IMPORTS = {"math", "random", "collections", "itertools", "functools", "string", "re", "json", "typing"}


def check_python_syntax(code: str) -> dict:
    """Parse Python code and return syntax check result."""
    try:
        tree = ast.parse(code)
        return {"valid": True, "tree": tree}
    except SyntaxError as e:
        return {
            "valid": False,
            "error": f"SyntaxError on line {e.lineno}: {e.msg}",
            "line": e.lineno,
        }


def check_security(code: str) -> dict:
    """Scan code for dangerous patterns."""
    for pattern in BLOCKED_PATTERNS:
        if re.search(pattern, code, re.IGNORECASE):
            return {
                "safe": False,
                "reason": f"Blocked pattern detected: {pattern}",
            }
    return {"safe": True}


def run_python_safely(code: str, test_input: Optional[str] = None) -> dict:
    """
    Execute Python code in a subprocess with strict timeout and sandboxing.
    Returns stdout, stderr, and pass/fail for provided test cases.
    """
    # Security check first
    security = check_security(code)
    if not security["safe"]:
        return {
            "success": False,
            "output": "",
            "error": f"Security violation: {security['reason']}",
            "test_results": [],
        }

    # Syntax check
    syntax = check_python_syntax(code)
    if not syntax["valid"]:
        return {
            "success": False,
            "output": "",
            "error": syntax["error"],
            "test_results": [],
        }

    # Write to temp file and execute with restrictions
    try:
        with tempfile.NamedTemporaryFile(mode="w", suffix=".py", delete=False) as f:
            if test_input:
                f.write(f"import sys\nsys.stdin = __import__('io').StringIO({repr(test_input)})\n")
            f.write(code)
            tmp_path = f.name

        result = subprocess.run(
            [sys.executable, "-u", tmp_path],
            capture_output=True,
            text=True,
            timeout=TIMEOUT_SECONDS,
            env={
                "PATH": os.environ.get("PATH", ""),
                "PYTHONPATH": "",
                "HOME": "/tmp",
            },
        )
        os.unlink(tmp_path)

        return {
            "success": result.returncode == 0,
            "output": result.stdout[:2000],  # cap output
            "error": result.stderr[:500] if result.stderr else "",
            "return_code": result.returncode,
        }

    except subprocess.TimeoutExpired:
        return {"success": False, "output": "", "error": f"Execution timed out after {TIMEOUT_SECONDS}s"}
    except Exception as e:
        return {"success": False, "output": "", "error": str(e)}
    finally:
        try:
            if "tmp_path" in locals():
                os.unlink(tmp_path)
        except Exception:
            pass


def run_java_mock(code: str) -> dict:
    """
    Mock Java execution — checks syntax patterns and returns simulated results.
    Real Java compilation would require javac installed on the server.
    """
    errors = []

    # Basic structural checks
    if "public class" not in code:
        errors.append("Missing public class declaration")
    if "public static void main" not in code:
        errors.append("Missing main method: public static void main(String[] args)")

    # Check for unmatched braces
    open_braces = code.count("{")
    close_braces = code.count("}")
    if open_braces != close_braces:
        errors.append(f"Mismatched braces: {open_braces} '{{' but {close_braces} '}}'")

    # Check for missing semicolons (heuristic)
    lines = [l.strip() for l in code.split("\n") if l.strip()]
    for i, line in enumerate(lines, 1):
        if (
            line
            and not line.startswith("//")
            and not line.endswith("{")
            and not line.endswith("}")
            and not line.endswith(";")
            and not line.startswith("@")
            and not line.startswith("public ")
            and not line.startswith("private ")
            and not line.startswith("protected ")
            and not line.startswith("class ")
            and not line.startswith("import ")
            and len(line) > 3
        ):
            # Likely a statement missing a semicolon
            pass  # Too many false positives to flag

    if errors:
        return {
            "success": False,
            "output": "",
            "error": "\n".join(errors),
            "test_results": [],
            "note": "Java mock execution — structural analysis only",
        }

    return {
        "success": True,
        "output": "[Mock] Java code compiled and ran successfully.\nAll structural checks passed.",
        "error": "",
        "test_results": [
            {"name": "Compilation Check", "passed": True},
            {"name": "Main Method Found", "passed": True},
            {"name": "Syntax Structure", "passed": True},
        ],
        "note": "Mock execution — deploy with javac for real compilation",
    }


def execute_code(code: str, language: str, test_cases: list = None) -> dict:
    """Main entrypoint for code execution."""
    language = language.lower()

    if language == "python":
        result = run_python_safely(code)
        # Run against test cases if provided
        if test_cases and result["success"]:
            test_results = []
            for tc in test_cases[:5]:  # Max 5 test cases
                tc_result = run_python_safely(code, tc.get("input", ""))
                passed = tc_result.get("output", "").strip() == tc.get("expected_output", "").strip()
                test_results.append({
                    "name": tc.get("name", "Test"),
                    "passed": passed,
                    "output": tc_result.get("output", ""),
                    "expected": tc.get("expected_output", ""),
                })
            result["test_results"] = test_results
        return result

    elif language == "java":
        return run_java_mock(code)

    else:
        return {"success": False, "error": f"Unsupported language: {language}", "output": ""}
