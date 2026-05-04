import { globSync } from "glob";
import { basename, resolve } from "path";
import { readFileSync } from "fs";

export interface NamingConsistencyResult {
  score: number;
  maxScore: number;
  issues: string[];
}

export function measureNamingConsistency(dir: string): NamingConsistencyResult {
  const absDir = resolve(dir);
  const files = globSync("**/*.{tsx,jsx}", {
    cwd: absDir,
    absolute: true,
    ignore: ["node_modules/**", "dist/**", "*.test.*", "*.spec.*", "*.stories.*", "**/index.{ts,tsx}"],
  });

  const issues: string[] = [];
  let totalChecks = 0;
  let passed = 0;

  for (const file of files) {
    const fileName = basename(file).replace(/\.(tsx|ts|jsx)$/, "");
    totalChecks++;

    // Check PascalCase file name
    if (fileName[0] !== fileName[0].toUpperCase()) {
      issues.push(`${fileName} — file not PascalCase`);
    } else {
      passed++;
    }

    // Check Props interface naming
    const content = readFileSync(file, "utf-8");
    const propsMatch = content.match(/interface\s+(\w+Props)/);
    if (propsMatch) {
      totalChecks++;
      const expected = `${fileName}Props`;
      if (propsMatch[1] === expected || propsMatch[1] === "Props") {
        passed++;
      } else {
        issues.push(`${fileName} — props interface "${propsMatch[1]}" should be "${expected}" or "Props"`);
      }
    }
  }

  if (totalChecks === 0) {
    return { score: 25, maxScore: 25, issues: [] };
  }

  const maxScore = 25;
  const ratio = passed / totalChecks;
  const score = Math.round(ratio * maxScore);

  return { score, maxScore, issues };
}
