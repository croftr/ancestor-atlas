import { describe, expect, it, vi } from "vitest";
import { handleDeleteAccount, type DeleteAccountDeps } from "../../api/delete-account";

const makeRequest = (authHeader?: string) =>
  new Request("https://ancestoratlas.org/api/delete-account", {
    method: "POST",
    headers: authHeader ? { Authorization: authHeader } : undefined,
  });

describe("POST /api/delete-account", () => {
  it("returns 503 when server credentials are not configured", async () => {
    const res = await handleDeleteAccount(makeRequest("Bearer token"), null);
    expect(res.status).toBe(503);
  });

  it("returns 401 when the Authorization header is missing or malformed", async () => {
    const deps: DeleteAccountDeps = {
      getUserByToken: vi.fn(),
      deleteUserById: vi.fn(),
    };
    expect((await handleDeleteAccount(makeRequest(), deps)).status).toBe(401);
    expect((await handleDeleteAccount(makeRequest("Basic abc"), deps)).status).toBe(401);
    expect(deps.getUserByToken).not.toHaveBeenCalled();
  });

  it("returns 401 when the token does not resolve to a valid user", async () => {
    const deps: DeleteAccountDeps = {
      getUserByToken: vi.fn().mockResolvedValue({ userId: null, error: "JWT expired" }),
      deleteUserById: vi.fn(),
    };
    const res = await handleDeleteAccount(makeRequest("Bearer expired-jwt"), deps);
    expect(res.status).toBe(401);
    expect(deps.deleteUserById).not.toHaveBeenCalled();
  });

  it("deletes the authenticated user and returns 200", async () => {
    const deps: DeleteAccountDeps = {
      getUserByToken: vi.fn().mockResolvedValue({ userId: "user-123", error: null }),
      deleteUserById: vi.fn().mockResolvedValue({ error: null }),
    };
    const res = await handleDeleteAccount(makeRequest("Bearer valid-jwt"), deps);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(deps.getUserByToken).toHaveBeenCalledWith("valid-jwt");
    expect(deps.deleteUserById).toHaveBeenCalledWith("user-123");
  });

  it("returns 500 if deleting the user fails", async () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const deps: DeleteAccountDeps = {
      getUserByToken: vi.fn().mockResolvedValue({ userId: "user-123", error: null }),
      deleteUserById: vi.fn().mockResolvedValue({ error: "db error" }),
    };
    const res = await handleDeleteAccount(makeRequest("Bearer valid-jwt"), deps);
    expect(res.status).toBe(500);
    errSpy.mockRestore();
  });
});
