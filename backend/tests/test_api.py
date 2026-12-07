import asyncio
import httpx

from app.config import Settings, get_settings
from app.main import create_app


def run_async(coro):
    return asyncio.run(coro)


async def request(app, method: str, path: str, **kwargs):
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        return await client.request(method, path, **kwargs)


def test_health_endpoint():
    app = create_app()
    resp = run_async(request(app, "GET", "/api/health"))
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok", "service": "codearnea-api"}


def test_execution_disabled_by_default():
    app = create_app()
    status_resp = run_async(request(app, "GET", "/api/execution/status"))
    assert status_resp.status_code == 200
    body = status_resp.json()
    assert body["enabled"] is False
    assert body["docker_available"] is False

    exec_resp = run_async(
        request(
            app,
            "POST",
            "/api/execute",
            json={"language": "python", "code": "print('hello')", "stdin": ""},
        )
    )
    assert exec_resp.status_code == 200
    exec_body = exec_resp.json()
    assert exec_body["success"] is False
    assert exec_body["status"] == "disabled"


def test_execution_rejects_invalid_language_and_blank_code():
    app = create_app()
    bad_lang = run_async(
        request(
            app,
            "POST",
            "/api/execute",
            json={"language": "ruby", "code": "puts 'hi'"},
        )
    )
    assert bad_lang.status_code == 422

    blank_code = run_async(
        request(
            app,
            "POST",
            "/api/execute",
            json={"language": "python", "code": "   "},
        )
    )
    assert blank_code.status_code == 422


def test_execution_rejects_null_bytes_when_enabled():
    app = create_app()
    app.dependency_overrides[get_settings] = lambda: Settings(code_execution_enabled=True)

    resp = run_async(
        request(
            app,
            "POST",
            "/api/execute",
            json={"language": "python", "code": "print('a\x00b')"},
        )
    )
    assert resp.status_code == 400


def test_mentor_disabled_by_default_and_does_not_leak_urls():
    app = create_app()
    status_resp = run_async(request(app, "GET", "/api/mentor/status"))
    assert status_resp.status_code == 200
    data = status_resp.json()
    assert data["enabled"] is False
    assert data["available"] is False
    assert "11434" not in data["message"]

    chat_resp = run_async(
        request(
            app,
            "POST",
            "/api/mentor/chat",
            json={"message": "Explain recursion"},
        )
    )
    assert chat_resp.status_code == 503


def test_request_body_size_limit():
    app = create_app()
    huge_payload = "x" * 70000
    resp = run_async(
        request(
            app,
            "POST",
            "/api/execute",
            content=huge_payload,
            headers={"Content-Type": "application/json"},
        )
    )
    assert resp.status_code == 413
