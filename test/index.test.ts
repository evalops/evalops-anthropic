import { describe, expect, it, vi } from "vitest";
import { Anthropic, buildEvalOpsHeaders, buildProviderRef } from "../src/index";

describe("evalops-anthropic", () => {
  it("stamps both current and future org headers", () => {
    expect(buildEvalOpsHeaders({
      organizationId: "org_123",
      principal: "user:ada",
      teamId: "team_platform",
      workload: "maestro-coding-session",
      sessionId: "sess_123",
      evidenceId: "evt_456",
    })).toMatchObject({
      "X-Organization-ID": "org_123",
      "X-EvalOps-Organization-ID": "org_123",
      "X-EvalOps-Principal": "user:ada",
      "X-EvalOps-Team-ID": "team_platform",
      "X-EvalOps-Workload": "maestro-coding-session",
      "X-EvalOps-Session-ID": "sess_123",
      "X-EvalOps-Evidence-ID": "evt_456",
    });
  });

  it("builds the default Anthropic provider ref", () => {
    expect(buildProviderRef()).toMatchObject({
      provider: "anthropic",
      environment: "prod",
    });
  });

  it("injects provider_ref without mutating request body", () => {
    vi.stubEnv("EVALOPS_API_KEY", "token");
    const client = new Anthropic({ organizationId: "org_123" });
    const body = { model: "claude-sonnet-4.6", max_tokens: 128, messages: [{ role: "user", content: "hello" }] };

    expect(client.withProviderRef(body)).toMatchObject({
      ...body,
      provider_ref: { provider: "anthropic", environment: "prod" },
    });
    expect(body).not.toHaveProperty("provider_ref");
  });
});
