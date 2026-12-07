import os
import shutil
import subprocess
import tempfile
import time
import uuid
from dataclasses import dataclass

from app.config import Settings
from app.schemas.execution import ExecutionLimits, ExecutionResponse, ExecutionStatusResponse, SupportedLanguage
from app.security.validation import truncate_output, validate_no_null_bytes


@dataclass(frozen=True)
class LanguageSpec:
    filename: str
    image_attr: str
    run_cmd: str


LANGUAGE_SPECS: dict[SupportedLanguage, LanguageSpec] = {
    "python": LanguageSpec(
        filename="main.py",
        image_attr="execution_docker_image_python",
        run_cmd="python /workspace/main.py",
    ),
    "javascript": LanguageSpec(
        filename="main.js",
        image_attr="execution_docker_image_node",
        run_cmd="node /workspace/main.js",
    ),
    "c": LanguageSpec(
        filename="main.c",
        image_attr="execution_docker_image_gcc",
        run_cmd="gcc -O2 /workspace/main.c -o /tmp/program && /tmp/program",
    ),
    "cpp": LanguageSpec(
        filename="main.cpp",
        image_attr="execution_docker_image_gcc",
        run_cmd="g++ -std=c++17 -O2 /workspace/main.cpp -o /tmp/program && /tmp/program",
    ),
    "java": LanguageSpec(
        filename="Main.java",
        image_attr="execution_docker_image_java",
        run_cmd="javac -d /tmp /workspace/Main.java && java -cp /tmp Main",
    ),
}


def is_docker_available() -> bool:
    docker_bin = shutil.which("docker")
    if not docker_bin:
        return False
    try:
        probe = subprocess.run(
            [docker_bin, "info"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=3,
            check=False,
        )
        return probe.returncode == 0
    except Exception:
        return False


def get_execution_status_info(settings: Settings) -> ExecutionStatusResponse:
    limits = ExecutionLimits(
        timeout_seconds=settings.execution_timeout_seconds,
        memory_limit=settings.execution_memory_limit,
        cpu_limit=settings.execution_cpu_limit,
        max_output_bytes=settings.execution_max_output_bytes,
    )

    if not settings.code_execution_enabled:
        return ExecutionStatusResponse(
            enabled=False,
            docker_available=False,
            supported_languages=list(LANGUAGE_SPECS.keys()),
            message="Code execution is disabled by default (CODE_EXECUTION_ENABLED=false).",
            limits=limits,
        )

    docker_ok = is_docker_available()
    if not docker_ok:
        return ExecutionStatusResponse(
            enabled=True,
            docker_available=False,
            supported_languages=list(LANGUAGE_SPECS.keys()),
            message="Docker engine is not available. Execution remains disabled for security.",
            limits=limits,
        )

    return ExecutionStatusResponse(
        enabled=True,
        docker_available=True,
        supported_languages=list(LANGUAGE_SPECS.keys()),
        message="Isolated Docker sandbox execution is ready.",
        limits=limits,
    )


def execute_in_docker(
    settings: Settings,
    language: SupportedLanguage,
    code: str,
    stdin: str = "",
) -> ExecutionResponse:
    validate_no_null_bytes(code, "code")
    validate_no_null_bytes(stdin, "stdin")

    if not settings.code_execution_enabled:
        return ExecutionResponse(
            success=False,
            status="disabled",
            message="Code execution is disabled on this server (CODE_EXECUTION_ENABLED=false).",
        )

    docker_bin = shutil.which("docker")
    if not docker_bin or not is_docker_available():
        return ExecutionResponse(
            success=False,
            status="disabled",
            message="Docker sandbox is unavailable. Host execution fallback is strictly disabled.",
        )

    spec = LANGUAGE_SPECS[language]
    image = getattr(settings, spec.image_attr)
    container_name = f"codearnea_exec_{uuid.uuid4().hex[:12]}"

    temp_dir = tempfile.mkdtemp(prefix="codearnea_run_")
    start_ts = time.monotonic()

    try:
        os.chmod(temp_dir, 0o755)
        source_path = os.path.join(temp_dir, spec.filename)
        with open(source_path, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(code)
        os.chmod(source_path, 0o644)

        docker_cmd = [
            docker_bin,
            "run",
            "--rm",
            "--name",
            container_name,
            "-i",
            "--network",
            "none",
            "--user",
            "65534:65534",
            "--memory",
            settings.execution_memory_limit,
            "--memory-swap",
            settings.execution_memory_limit,
            "--cpus",
            settings.execution_cpu_limit,
            "--pids-limit",
            str(settings.execution_pids_limit),
            "--read-only",
            "--tmpfs",
            "/tmp:rw,noexec,nosuid,size=32m",
            "--cap-drop",
            "ALL",
            "--security-opt",
            "no-new-privileges:true",
            "-v",
            f"{temp_dir}:/workspace:ro",
            image,
            "sh",
            "-c",
            spec.run_cmd,
        ]

        proc = subprocess.run(
            docker_cmd,
            input=stdin.encode("utf-8"),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=settings.execution_timeout_seconds,
            check=False,
        )

        elapsed_ms = int((time.monotonic() - start_ts) * 1000)
        stdout_text = truncate_output(proc.stdout, settings.execution_max_output_bytes)
        stderr_text = truncate_output(proc.stderr, settings.execution_max_output_bytes)

        if proc.returncode == 0:
            return ExecutionResponse(
                success=True,
                status="completed",
                stdout=stdout_text,
                stderr=stderr_text,
                execution_time_ms=elapsed_ms,
                message="Execution completed inside isolated container.",
            )

        status_label = (
            "compile_error"
            if language in ("c", "cpp", "java") and not stdout_text and stderr_text
            else "runtime_error"
        )
        return ExecutionResponse(
            success=False,
            status=status_label,
            stdout=stdout_text,
            stderr=stderr_text,
            execution_time_ms=elapsed_ms,
            message=f"Process exited with status {proc.returncode}.",
        )

    except subprocess.TimeoutExpired:
        subprocess.run(
            [docker_bin, "rm", "-f", container_name],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=5,
            check=False,
        )
        return ExecutionResponse(
            success=False,
            status="timeout",
            stdout="",
            stderr=f"Execution timed out after {settings.execution_timeout_seconds}s.",
            execution_time_ms=settings.execution_timeout_seconds * 1000,
            message="Execution time limit exceeded.",
        )
    except Exception:
        return ExecutionResponse(
            success=False,
            status="error",
            stdout="",
            stderr="Sandboxed execution failed unexpectedly.",
            message="Execution service error.",
        )
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)
