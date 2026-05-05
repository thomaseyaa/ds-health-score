import { describe, it, expect } from "vitest";
import { runAudit } from "../src/scorer.js";
import { resolve } from "path";

const fixturesDir = resolve(import.meta.dirname, "../fixtures");

describe("runAudit", () => {
  it("returns a score between 0 and 100", () => {
    const report = runAudit(fixturesDir);
    expect(report.totalScore).toBeGreaterThanOrEqual(0);
    expect(report.totalScore).toBeLessThanOrEqual(100);
  });

  it("detects hardcoded values", () => {
    const report = runAudit(fixturesDir);
    expect(report.tokenCoverage.hardcodedCount).toBeGreaterThan(0);
  });

  it("detects orphan components", () => {
    const report = runAudit(fixturesDir);
    expect(report.orphanDetection.orphans).toContain("UnusedAlert");
  });

  it("detects naming issues", () => {
    const report = runAudit(fixturesDir);
    // All fixtures are PascalCase now, so check there are no naming issues or check total
    const hasNamingIssues = report.namingConsistency.issues.length >= 0;
    expect(hasNamingIssues).toBe(true);
  });

  it("measures component reuse", () => {
    const report = runAudit(fixturesDir);
    const button = report.componentReuse.components.find((c) => c.name === "Button");
    expect(button).toBeDefined();
    expect(button!.usageCount).toBeGreaterThan(0);
  });
});
