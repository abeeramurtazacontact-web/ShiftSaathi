import { describe, expect, it } from "vitest";
import { formatLogEntry } from "@/lib/logger";

describe("logger", () => {
  it("redacts user text, contact fields, raw IPs, and secrets", () => {
    const line = formatLogEntry("info", "quotes.submitted", {
      cityFrom: "Lahore",
      email: "user@example.com",
      phone: "0300-1234567",
      notes: "private user text",
      ip: "203.0.113.5",
      token: "secret-token",
    });
    const parsed = JSON.parse(line) as { meta: Record<string, unknown> };
    expect(parsed.meta.cityFrom).toBe("Lahore");
    expect(parsed.meta.email).toBe("[REDACTED]");
    expect(parsed.meta.phone).toBe("[REDACTED]");
    expect(parsed.meta.notes).toBe("[REDACTED]");
    expect(parsed.meta.ip).toBe("[REDACTED]");
    expect(parsed.meta.token).toBe("[REDACTED]");
  });
});
