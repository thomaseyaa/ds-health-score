import { globSync } from "glob";
import { readFileSync } from "fs";
import { basename } from "path";
import { resolve } from "path";

export interface OrphanDetectionResult {
  score: number;
  maxScore: number;
  orphans: string[];
}

export function measureOrphans(dir: string): OrphanDetectionResult {
  const absDir = resolve(dir);

  const componentFiles = globSync("**/*.{tsx,jsx}", {
    cwd: absDir,
    absolute: true,
    ignore: ["node_modules/**", "dist/**", "*.test.*", "*.spec.*", "*.stories.*", "**/index.{ts,tsx}"],
  });

  const componentNames = componentFiles
    .map((f) => basename(f).replace(/\.(tsx|ts|jsx)$/, ""))
    .filter((name) => name[0] === name[0].toUpperCase());

  const allFiles = globSync("**/*.{tsx,ts,jsx}", {
    cwd: absDir,
    absolute: true,
    ignore: ["node_modules/**", "dist/**"],
  });

  const orphans: string[] = [];

  for (const name of componentNames) {
    let isImported = false;
    const importRegex = new RegExp(`import.*\\b${name}\\b`);

    for (const file of allFiles) {
      if (basename(file).replace(/\.(tsx|ts|jsx)$/, "") === name) continue;
      const content = readFileSync(file, "utf-8");
      if (importRegex.test(content)) {
        isImported = true;
        break;
      }
    }

    if (!isImported) orphans.push(name);
  }

  if (componentNames.length === 0) {
    return { score: 20, maxScore: 20, orphans: [] };
  }

  const maxScore = 20;
  const orphanRatio = orphans.length / componentNames.length;
  const score = Math.round((1 - orphanRatio) * maxScore);

  return { score, maxScore, orphans };
}
