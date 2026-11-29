import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../auth/session", () => ({
  requireAdmin: vi.fn(),
}));

vi.mock("./route", () => ({
  withErrorHandling: vi.fn(async (handler: () => unknown) => handler()),
}));

import { requireAdmin } from "../auth/session";
import { withAdmin } from "./admin";

const requireAdminMock = requireAdmin as unknown as ReturnType<typeof vi.fn>;
const request = {} as never;
const admin = { id: "admin-1", role: "ADMIN" } as never;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("withAdmin", () => {
  it("checks admin access before running the handler", async () => {
    requireAdminMock.mockResolvedValue(admin);
    const handler = vi.fn(() => ({ ok: true }));

    await withAdmin(request, handler);

    expect(requireAdminMock).toHaveBeenCalledWith(request);
    expect(handler).toHaveBeenCalledWith(admin);
  });

  it("does not run the handler when the admin check fails", async () => {
    requireAdminMock.mockRejectedValue(new Error("forbidden"));
    const handler = vi.fn();

    await expect(withAdmin(request, handler)).rejects.toThrow("forbidden");
    expect(handler).not.toHaveBeenCalled();
  });
});
