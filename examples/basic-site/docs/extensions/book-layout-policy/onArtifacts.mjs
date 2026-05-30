import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EXTENSION_DIR = path.dirname(fileURLToPath(import.meta.url));

export default async function onArtifacts(ctx) {
  const policy = JSON.parse(await readFile(path.join(EXTENSION_DIR, 'policy.json'), 'utf8'));
  const targetFiles = await listTargetFiles(ctx.contentRoot, policy.targets || ['README.md']);
  const violations = [];

  for (const filePath of targetFiles) {
    const raw = await readFile(filePath, 'utf8');
    const headings = extractHeadings(raw);
    const missingSections = (policy.requiredSections || []).filter((section) => !headings.has(normalizeHeading(section)));
    if (missingSections.length) {
      violations.push({
        file: path.relative(ctx.contentRoot, filePath).split(path.sep).join('/'),
        missingSections
      });
    }
  }

  const reportDir = path.join(ctx.artifactsDir || path.join(ctx.root, 'artifacts'), 'extensions', 'book-layout-policy');
  await mkdir(reportDir, { recursive: true });
  await writeFile(
    path.join(reportDir, 'report.json'),
    JSON.stringify({
      generatedAt: new Date().toISOString(),
      extension: 'book-layout-policy',
      filesScanned: targetFiles.length,
      requiredSections: policy.requiredSections || [],
      violations
    }, null, 2) + '\n',
    'utf8'
  );

  if (policy.failOnViolation !== false && violations.length) {
    throw new Error(`Book layout policy failed for ${violations.length} file(s).`);
  }

  return {
    report: 'extensions/book-layout-policy/report.json',
    violations: violations.length,
    status: violations.length ? 'warn' : 'ok'
  };
}

async function listTargetFiles(rootDir, targets) {
  const files = await listMarkdownFiles(rootDir);
  return files.filter((filePath) => targets.some((target) => filePath.endsWith(target)));
}

async function listMarkdownFiles(rootDir) {
  const entries = await readdir(rootDir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...await listMarkdownFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(fullPath);
    }
  }
  return files.sort();
}

function extractHeadings(raw) {
  const headings = new Set();
  raw.split('\n').forEach((line) => {
    const match = line.match(/^##\s+(.+?)\s*$/);
    if (match) headings.add(normalizeHeading(match[1]));
  });
  return headings;
}

function normalizeHeading(value) {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
}
