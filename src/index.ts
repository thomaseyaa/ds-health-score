#!/usr/bin/env node

import { Command } from "commander";
import { resolve } from "path";
import { runAudit, formatReport } from "./scorer.js";

const program = new Command();

program
  .name("ds-health-score")
  .description("Lighthouse for design systems — audit your DS health")
  .version("0.1.0")
  .argument("<dir>", "Directory to audit")
  .option("--format <format>", "Output format: text or json", "text")
  .option("--threshold <score>", "Fail if score is below threshold", parseInt)
  .action((dir, opts) => {
    const report = runAudit(resolve(dir));

    if (opts.format === "json") {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(formatReport(report));
    }

    if (opts.threshold && report.totalScore < opts.threshold) {
      console.log(`\nScore ${report.totalScore} is below threshold ${opts.threshold}`);
      process.exit(1);
    }
  });

program.parse();
