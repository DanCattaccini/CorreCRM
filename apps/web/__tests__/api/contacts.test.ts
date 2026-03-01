import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@clerk/nextjs/server", () => ({
  auth: vi.fn(() => Promise.resolve({ userId: "test-user-1" })),
}));

vi.mock("@/lib/auth", () => ({
  getWorkspaceId: vi.fn(() => Promise.resolve("workspace-id-1")),
}));

describe("POST /api/contacts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates request body and returns 400 for invalid input", async () => {
    const { POST } = await import("@/app/api/contacts/route");
    const req = new Request("http://localhost/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "", phone: "" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBeTruthy();
  });

  it("returns 400 for missing body", async () => {
    const { POST } = await import("@/app/api/contacts/route");
    const req = new Request("http://localhost/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "invalid",
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
