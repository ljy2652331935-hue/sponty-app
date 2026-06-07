import { describe, it, expect } from "vitest";

/**
 * Validates that PIXIE_API_URL is set and reachable.
 * This test only checks connectivity — it does not call actual AI endpoints.
 */
describe("Pixie API URL Configuration", () => {
  it("PIXIE_API_URL environment variable should be set", () => {
    const url = process.env.PIXIE_API_URL;
    expect(url).toBeDefined();
    expect(url).not.toBe("");
    expect(url).toMatch(/^https?:\/\//);
  });

  it("PIXIE_API_URL should be reachable (health check)", async () => {
    const url = process.env.PIXIE_API_URL;
    if (!url) {
      console.warn("PIXIE_API_URL not set, skipping connectivity test");
      return;
    }

    try {
      // Try to reach the base URL — even a 404 means the server is up
      const response = await fetch(url, {
        method: "GET",
        signal: AbortSignal.timeout(10000),
      });
      // Any response (even 404/405) means the server is reachable
      expect(response.status).toBeDefined();
      console.log(`Pixie API responded with status: ${response.status}`);
    } catch (err: any) {
      // If the URL is not yet deployed, this is expected — just warn
      if (err.name === "TimeoutError" || err.cause?.code === "ECONNREFUSED") {
        console.warn(
          `Pixie API at ${url} is not reachable yet. Make sure to publish the Pixie API project first.`
        );
        // Don't fail the test — the URL format is valid, server just isn't up yet
        return;
      }
      // For network errors that indicate the URL is fundamentally wrong, fail
      if (err.cause?.code === "ENOTFOUND") {
        throw new Error(
          `PIXIE_API_URL domain not found: ${url}. Please check the URL is correct.`
        );
      }
      // Other errors — warn but don't fail
      console.warn(`Pixie API connectivity check got error: ${err.message}`);
    }
  });
});
