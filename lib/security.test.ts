import { beforeEach, describe, expect, it } from "vitest";
import {
  checkRateLimit,
  hashIp,
  isHoneypotTriggered,
  isSafeHttpUrl,
  resetRateLimits,
  sanitizeInternalPath,
} from "@/lib/security";

describe("security helpers", () => {
  beforeEach(() => resetRateLimits());

  it("hashes IP addresses deterministically with a given salt and never returns raw IP", () => {
    const h1 = hashIp("203.0.113.10", "test-salt");
    const h2 = hashIp("203.0.113.10", "test-salt");
    const h3 = hashIp("203.0.113.11", "test-salt");
    expect(h1).toHaveLength(64);
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
    expect(h1).not.toContain("203.0.113.10");
  });

  it("detects filled honeypot fields", () => {
    expect(isHoneypotTriggered("")).toBe(false);
    expect(isHoneypotTriggered("   ")).toBe(false);
    expect(isHoneypotTriggered(undefined)).toBe(false);
    expect(isHoneypotTriggered("https://spam.example")).toBe(true);
  });

  it("enforces sliding-window rate limits per key", () => {
    const now = 1_000_000;
    expect(checkRateLimit("k1", { limit: 2, windowMs: 60_000, now }).allowed).toBe(true);
    expect(checkRateLimit("k1", { limit: 2, windowMs: 60_000, now: now + 1000 }).allowed).toBe(true);
    expect(checkRateLimit("k1", { limit: 2, windowMs: 60_000, now: now + 2000 }).allowed).toBe(false);
    // Different key stays allowed
    expect(checkRateLimit("k2", { limit: 2, windowMs: 60_000, now: now + 2000 }).allowed).toBe(true);
    // Window expires
    expect(checkRateLimit("k1", { limit: 2, windowMs: 60_000, now: now + 61_000 }).allowed).toBe(true);
  });

  it("rejects non-http URLs and open redirects", () => {
    expect(isSafeHttpUrl("https://shiftsaathi.com")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(sanitizeInternalPath("/admin")).toBe("/admin");
    expect(sanitizeInternalPath("//evil.com")).toBe("/");
    expect(sanitizeInternalPath("https://evil.com")).toBe("/");
  });
});
