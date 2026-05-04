import { globSync } from "glob";
import { readFileSync } from "fs";
import { basename } from "path";
import { resolve } from "path";

export interface ComponentReuseResult {
  score: number;
  maxScore: number;
  components: { name: string; usageCount: number }[];
}

export function measureComponentReuse(dir: string): ComponentReuseResult {
  const absDir = resolve(dir);

  // Find all component files (PascalCase .tsx/.ts/.jsx)
  const componentFiles = globSync("**/*.{tsx,jsx}", {
    cwd: absDir,
    absolute: true,
    ignore: ["node_modules/**", "dist/**", "*.test.*", "*.spec.*", "*.stories.*", "**/index.{ts,tsx}"],
  });

  const componentNames = componentFiles
    .map((f) => basename(f).replace(/\.(tsx|ts|jsx)$/, ""))
    .filter((name) => name[0] === name[0].toUpperCase());

  // Find all source files to search for imports
  const allFiles = globSync("**/*.{tsx,ts,jsx}", {
    cwd: absDir,
    absolute: true,
    ignore: ["node_modules/**", "dist/**"],
  });

  const components: { name: string; usageCount: number }[] = [];

  for (const name of componentNames) {
    let usageCount = 0;
    const importRegex = new RegExp(`import.*\\b${name}\\b`, "g");
    const jsxRegex = new RegExp(`<${name}[\\s/>]`, "g");

    for (const file of allFiles) {
      // Don't count the component's own file
      if (basename(file).replace(/\.(tsx|ts|jsx)$/, "") === name) continue;

      const content = readFileSync(file, "utf-8");
      const importMatches = content.match(importRegex);
      const jsxMatches = content.match(jsxRegex);
      usageCount += (importMatches?.length || 0) + (jsxMatches?.length || 0);
    }

    components.push({ name, usageCount });
  }

  if (components.length === 0) {
    return { score: 25, maxScore: 25, components: [] };
  }

  const usedComponents = components.filter((c) => c.usageCount > 0).length;
  const reuseRatio = usedComponents / components.length;
  const maxScore = 25;
  const score = Math.round(reuseRatio * maxScore);

  return { score, maxScore, components };
}
