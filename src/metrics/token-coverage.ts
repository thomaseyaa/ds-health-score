import { globSync } from "glob";
import { readFileSync } from "fs";
import { resolve } from "path";

const HEX_COLOR = /#(?:[0-9a-fA-F]{3,4}){1,2}\b/g;
const RGB_COLOR = /rgba?\([^)]+\)/g;
const PIXEL_IN_STYLE = /(?:padding|margin|gap|fontSize|borderRadius|width|height)\s*:\s*["']?\d+px/g;
const TAILWIND_ARBITRARY = /(?:text|bg|border|p|m|gap|w|h|rounded)-\[([^\]]+)\]/g;

export interface TokenCoverageResult {
  score: number;
  maxScore: number;
  hardcodedCount: number;
  files: string[];
}

export function measureTokenCoverage(dir: string): TokenCoverageResult {
  const absDir = resolve(dir);
  const files = globSync("**/*.{tsx,ts,jsx,css}", {
    cwd: absDir,
    absolute: true,
    ignore: ["node_modules/**", "dist/**", "*.test.*", "*.spec.*", "*.stories.*"],
  });

  let hardcodedCount = 0;
  const affectedFiles: string[] = [];

  for (const file of files) {
    const content = readFileSync(file, "utf-8");
    const lines = content.split("\n");
    let fileHasIssues = false;

    for (const line of lines) {
      if (line.trim().startsWith("//") || line.trim().startsWith("import")) continue;

      const hexMatches = line.match(HEX_COLOR);
      const rgbMatches = line.match(RGB_COLOR);
      const pxMatches = line.match(PIXEL_IN_STYLE);
      const twMatches = line.match(TAILWIND_ARBITRARY);

      const count = (hexMatches?.length || 0) + (rgbMatches?.length || 0) + (pxMatches?.length || 0) + (twMatches?.length || 0);

      if (count > 0) {
        // Filter hex matches: only count those in style contexts
        if (hexMatches && (line.includes("style") || line.includes("color") || line.includes("Color") || line.includes("background") || line.includes("["))) {
          hardcodedCount += hexMatches.length;
          fileHasIssues = true;
        }
        if (rgbMatches) { hardcodedCount += rgbMatches.length; fileHasIssues = true; }
        if (pxMatches) { hardcodedCount += pxMatches.length; fileHasIssues = true; }
        if (twMatches) { hardcodedCount += twMatches.length; fileHasIssues = true; }
      }
    }

    if (fileHasIssues) affectedFiles.push(file);
  }

  const maxScore = 30;
  const score = hardcodedCount === 0 ? maxScore : Math.max(0, maxScore - Math.min(hardcodedCount * 2, maxScore));

  return { score, maxScore, hardcodedCount, files: affectedFiles };
}
