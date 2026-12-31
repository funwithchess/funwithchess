/**
 * Fails on a comment block longer than two lines. Part of `bun run lint`. Names
 * say what the code does; a comment says why, in a line or two. JSDoc is
 * exempt where it is the API reference or the file's header: on an `export`,
 * on a member, or at the top of the file.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const MAX_LINES = 2;
const SKIPPED = ["apps/web/src/routeTree.gen.ts"];

interface Problem {
  file: string;
  line: number;
  message: string;
}

function sourceFiles(): Array<string> {
  const listed = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
    encoding: "utf8",
  });
  return listed
    .split("\n")
    .filter((f) => /\.(ts|tsx)$/.test(f) && !SKIPPED.some((folder) => f.startsWith(folder)));
}

function commentKind(line: string): "line" | "open" | null {
  const s = line.trim();
  if (s.startsWith("//") && !s.startsWith("// oxlint-disable")) {
    return "line";
  }
  return s.startsWith("/*") ? "open" : null;
}

function isApiDoc(lines: Array<string>, start: number, end: number): boolean {
  if (!(lines[start] ?? "").trim().startsWith("/**")) {
    return false;
  }
  const before = lines.slice(0, start).filter((l) => l.trim() !== "");
  const next = lines.slice(end).find((l) => l.trim() !== "") ?? "";
  return before.length === 0 || next.startsWith("export ") || /^\s/.test(next);
}

function problems(file: string): Array<Problem> {
  const lines = readFileSync(file, "utf8").split("\n");
  const found: Array<Problem> = [];
  let start = -1;
  let inBlock = false;
  const close = (end: number): void => {
    if (start >= 0 && end - start > MAX_LINES && !isApiDoc(lines, start, end)) {
      const message = `${end - start}-line comment (max ${MAX_LINES}): say why in a line or two, or rename`;
      found.push({ file, line: start + 1, message });
    }
    start = -1;
  };
  for (const [i, line] of lines.entries()) {
    if (inBlock) {
      if (line.includes("*/")) {
        inBlock = false;
        close(i + 1);
      }
      continue;
    }
    const kind = commentKind(line);
    if (kind === null) {
      close(i);
    } else if (start < 0) {
      start = i;
    }
    if (kind === "open" && !line.includes("*/")) {
      inBlock = true;
    }
  }
  close(lines.length);
  return found;
}

const found = sourceFiles().flatMap(problems);
for (const p of found) {
  console.log(`${p.file}:${p.line}: ${p.message}`);
}
if (found.length > 0) {
  process.exitCode = 1;
}
