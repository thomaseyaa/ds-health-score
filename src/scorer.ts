import { measureTokenCoverage, type TokenCoverageResult } from "./metrics/token-coverage.js";
import { measureComponentReuse, type ComponentReuseResult } from "./metrics/component-reuse.js";
import { measureNamingConsistency, type NamingConsistencyResult } from "./metrics/naming-consistency.js";
import { measureOrphans, type OrphanDetectionResult } from "./metrics/orphan-detection.js";

export interface HealthReport {
  totalScore: number;
  tokenCoverage: TokenCoverageResult;
  componentReuse: ComponentReuseResult;
  namingConsistency: NamingConsistencyResult;
  orphanDetection: OrphanDetectionResult;
}

export function runAudit(dir: string): HealthReport {
  const tokenCoverage = measureTokenCoverage(dir);
  const componentReuse = measureComponentReuse(dir);
  const namingConsistency = measureNamingConsistency(dir);
  const orphanDetection = measureOrphans(dir);

  const totalScore = tokenCoverage.score + componentReuse.score + namingConsistency.score + orphanDetection.score;

  return { totalScore, tokenCoverage, componentReuse, namingConsistency, orphanDetection };
}

export function formatReport(report: HealthReport): string {
  const lines: string[] = [];

  lines.push(`\nDesign System Health Score: ${report.totalScore}/100\n`);

  lines.push(formatBar("Token coverage", report.tokenCoverage.score, report.tokenCoverage.maxScore));
  lines.push(formatBar("Component reuse", report.componentReuse.score, report.componentReuse.maxScore));
  lines.push(formatBar("Naming consistency", report.namingConsistency.score, report.namingConsistency.maxScore));
  lines.push(formatBar("Orphan components", report.orphanDetection.score, report.orphanDetection.maxScore));

  const issues: string[] = [];

  if (report.tokenCoverage.hardcodedCount > 0) {
    issues.push(`${report.tokenCoverage.hardcodedCount} hardcoded values found`);
  }

  const lowUse = report.componentReuse.components.filter((c) => c.usageCount <= 1);
  for (const c of lowUse) {
    if (c.usageCount === 0) issues.push(`${c.name} defined but never imported`);
    else issues.push(`${c.name} used only ${c.usageCount} time`);
  }

  for (const issue of report.namingConsistency.issues) {
    issues.push(issue);
  }

  for (const orphan of report.orphanDetection.orphans) {
    issues.push(`${orphan} is an orphan component (never imported)`);
  }

  if (issues.length > 0) {
    lines.push("\nIssues:");
    issues.forEach((issue, i) => lines.push(`  ${i + 1}. ${issue}`));
  }

  return lines.join("\n");
}

function formatBar(label: string, score: number, maxScore: number): string {
  const pct = Math.round((score / maxScore) * 100);
  const filled = Math.round(pct / 10);
  const empty = 10 - filled;
  const bar = "█".repeat(filled) + "░".repeat(empty);
  const paddedLabel = label.padEnd(22);
  return `  ${paddedLabel}${pct}% ${bar}  (${score}/${maxScore})`;
}
