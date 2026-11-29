import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../db", () => ({
  prisma: { session: { findUnique: vi.fn() } },
}));

import { prisma } from "../db";
import { SESSION_COOKIE } from "../http/cookies";
import { requireAdmin, requireUser } from "./session";

function requestWithSession(token?: string): NextRequest {
  return new NextRequest("http://localhost/api/test", {
    headers: token ? { cookie: `${SESSION_COOKIE}=${token}` } : {},
  });
}

beforeEach(() => vi.clearAllMocks());

describe("session guards", () => {
  it("requires a session", async () => {
    vi.mocked(prisma.session.findUnique).mockResolvedValue(null);
    await expect(requireUser(requestWithSession())).rejects.toMatchObject({ status: 401 });

    vi.mocked(prisma.session.findUnique).mockResolvedValue({
      expiresAt: new Date(Date.now() + 60_000),
      user: { id: "user-1", role: "CUSTOMER" },
    } as never);
    await expect(requireUser(requestWithSession("token"))).resolves.toMatchObject({ id: "user-1" });
  });

  it("requires an admin for admin routes", async () => {
    vi.mocked(prisma.session.findUnique).mockResolvedValue({
      expiresAt: new Date(Date.now() + 60_000),
      user: { id: "user-1", role: "CUSTOMER" },
    } as never);
    await expect(requireAdmin(requestWithSession("token"))).rejects.toMatchObject({ status: 403 });

    vi.mocked(prisma.session.findUnique).mockResolvedValue({
      expiresAt: new Date(Date.now() + 60_000),
      user: { id: "admin-1", role: "ADMIN" },
    } as never);
    await expect(requireAdmin(requestWithSession("token"))).resolves.toMatchObject({
      id: "admin-1",
    });
  });

  it("rejects expired sessions", async () => {
    vi.mocked(prisma.session.findUnique).mockResolvedValue({
      expiresAt: new Date(Date.now() - 60_000),
      user: { id: "user-1", role: "CUSTOMER" },
    } as never);
    await expect(requireUser(requestWithSession("token"))).rejects.toMatchObject({ status: 401 });
  });
});
