import pytest

from evalops_anthropic import Anthropic, build_evalops_headers, build_provider_ref


def test_headers_stamp_org_and_principal() -> None:
    assert build_evalops_headers(
        organization_id="org_123",
        principal="user:ada",
        team_id="team_platform",
        workload="maestro-coding-session",
        session_id="sess_123",
        evidence_id="evt_456",
    ) == {
        "X-Organization-ID": "org_123",
        "X-EvalOps-Organization-ID": "org_123",
        "X-EvalOps-Principal": "user:ada",
        "X-EvalOps-Team-ID": "team_platform",
        "X-EvalOps-Workload": "maestro-coding-session",
        "X-EvalOps-Session-ID": "sess_123",
        "X-EvalOps-Evidence-ID": "evt_456",
    }


def test_headers_require_org() -> None:
    with pytest.raises(ValueError):
        build_evalops_headers()


def test_default_provider_ref() -> None:
    assert build_provider_ref() == {"provider": "anthropic", "environment": "prod"}


def test_with_provider_ref_does_not_mutate_input(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("EVALOPS_API_KEY", "token")
    client = Anthropic(organization_id="org_123")
    body = {"model": "claude-sonnet-4.6", "max_tokens": 128, "messages": []}

    assert client.with_provider_ref(body)["provider_ref"] == {
        "provider": "anthropic",
        "environment": "prod",
    }
    assert "provider_ref" not in body
