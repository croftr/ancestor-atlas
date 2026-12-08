import { describe, expect, it, vi } from "vitest";
import {
  buildAdminStats,
  handleAdminStats,
  parseAdminEmails,
  type AdminStatsDeps,
  type RawAdminData,
} from "../../api/admin-stats";

const makeRequest = (token?: string) =>
  new Request("https://ancestoratlas.org/api/admin-stats", {
    method: "GET",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });

const SAMPLE_DATA: RawAdminData = {
  users: [
    {
      id: "u1",
      email: "rob@robincroft.com",
      createdAt: "2026-12-07T10:00:00Z",
      lastSignInAt: "2026-12-08T09:00:00Z",
    },
    {
      id: "u2",
      email: "reader@example.com",
      createdAt: "2026-11-20T10:00:00Z",
      lastSignInAt: "2026-11-25T10:00:00Z",
    },
  ],
  favourites: [
    { user_id: "u1", item_type: "entity", item_id: "neanderthal", created_at: "2026-12-08T09:10:00Z" },
    { user_id: "u2", item_type: "entity", item_id: "neanderthal", created_at: "2026-11-21T09:10:00Z" },
    { user_id: "u2", item_type: "tour", item_id: "out-of-africa", created_at: "2026-11-22T09:10:00Z" },
  ],
  subscriptions: [
    {
      user_id: "u1",
      topics: ["hominins", "dna"],
      entity_ids: [],
      include_favourites: true,
      cadence: "weekly",
      last_notified_at: "2026-12-06T03:00:00Z",
    },
    {
      user_id: "u2",
      topics: ["dna"],
      entity_ids: [],
      include_favourites: false,
      cadence: "off",
      last_notified_at: null,
    },
  ],
  tourProgress: [
    { user_id: "u1", tour_id: "out-of-africa", stop_index: 9, completed: true, updated_at: "2026-12-08T09:05:00Z" },
    { user_id: "u2", tour_id: "out-of-africa", stop_index: 3, completed: false, updated_at: "2026-11-22T09:05:00Z" },
  ],
  sentNotifications: [
    { user_id: "u1", story_id: "s1", sent_at: "2026-12-06T03:00:00Z" },
    { user_id: "u1", story_id: "s2", sent_at: "2026-11-01T03:00:00Z" },
  ],
};

describe("GET /api/admin-stats", () => {
  it("parses comma-separated admin emails case-insensitively", () => {
    const emails = parseAdminEmails(" Rob@RobinCroft.com , angelajanecroft@gmail.com ");
    expect(emails.has("rob@robincroft.com")).toBe(true);
    expect(emails.has("angelajanecroft@gmail.com")).toBe(true);
    expect(emails.size).toBe(2);
  });

  it("returns 401 when Authorization header is missing or session is invalid", async () => {
    const deps: AdminStatsDeps = {
      adminEmails: parseAdminEmails("rob@robincroft.com"),
      getCallerByToken: vi.fn().mockResolvedValue({ email: null, emailConfirmed: false, error: "bad jwt" }),
      fetchAllData: vi.fn(),
    };
    expect((await handleAdminStats(makeRequest(), deps)).status).toBe(401);
    expect((await handleAdminStats(makeRequest("expired"), deps)).status).toBe(401);
    expect(deps.fetchAllData).not.toHaveBeenCalled();
  });

  it("quietly returns { isAdmin: false } for non-admin or unconfirmed users without querying data", async () => {
    const deps: AdminStatsDeps = {
      adminEmails: parseAdminEmails("rob@robincroft.com"),
      getCallerByToken: vi.fn().mockResolvedValue({ email: "other@example.com", emailConfirmed: true, error: null }),
      fetchAllData: vi.fn(),
    };
    const res = await handleAdminStats(makeRequest("valid"), deps);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ isAdmin: false });
    expect(deps.fetchAllData).not.toHaveBeenCalled();

    const unconfirmedDeps: AdminStatsDeps = {
      ...deps,
      getCallerByToken: vi.fn().mockResolvedValue({ email: "rob@robincroft.com", emailConfirmed: false, error: null }),
    };
    const res2 = await handleAdminStats(makeRequest("valid"), unconfirmedDeps);
    expect(res2.status).toBe(200);
    expect(await res2.json()).toEqual({ isAdmin: false });
    expect(unconfirmedDeps.fetchAllData).not.toHaveBeenCalled();
  });

  it("returns aggregated stats for an allow-listed admin", async () => {
    const now = new Date("2026-12-08T12:00:00Z");
    const deps: AdminStatsDeps = {
      adminEmails: parseAdminEmails("rob@robincroft.com,angelajanecroft@gmail.com"),
      getCallerByToken: vi.fn().mockResolvedValue({ email: "ROB@robincroft.com", emailConfirmed: true, error: null }),
      fetchAllData: vi.fn().mockResolvedValue(SAMPLE_DATA),
    };
    const res = await handleAdminStats(makeRequest("valid"), deps, now);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.isAdmin).toBe(true);
    expect(body.summary).toEqual({
      totalUsers: 2,
      newUsers7d: 1,
      newUsers30d: 2,
      activeUsers7d: 1,
      activeUsers30d: 2,
      totalFavourites: 3,
      favouritesByType: { entity: 2, tour: 1, news: 0 },
      alertsActive: 1,
      alertsDaily: 0,
      alertsWeekly: 1,
      alertsIncludeFavourites: 1,
      toursStarted: 2,
      toursCompleted: 1,
      emailsSentTotal: 2,
      emailsSent7d: 1,
    });
    expect(body.topFavourites[0]).toEqual({ itemType: "entity", itemId: "neanderthal", count: 2 });
    expect(body.tourStats).toEqual([{ tourId: "out-of-africa", started: 2, completed: 1 }]);
    expect(body.users[0].email).toBe("rob@robincroft.com");
    expect(body.users[0].emailsSent).toBe(2);
  });

  it("builds empty stats cleanly when there are no users", () => {
    const empty = buildAdminStats(
      { users: [], favourites: [], subscriptions: [], tourProgress: [], sentNotifications: [] },
      new Date("2026-12-08T12:00:00Z"),
    );
    expect(empty.summary.totalUsers).toBe(0);
    expect(empty.topFavourites).toEqual([]);
    expect(empty.users).toEqual([]);
  });
});
