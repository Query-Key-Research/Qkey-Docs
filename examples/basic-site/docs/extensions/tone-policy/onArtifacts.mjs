import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EXTENSION_DIR = path.dirname(fileURLToPath(import.meta.url));

export default async function onArtifacts(ctx) {
  const policy = await readPolicy();
  const files = await listMarkdownFiles(ctx.contentRoot);
  const violations = [];

  for (const filePath of files) {
    const raw = await readFile(filePath, 'utf8');
    const lines = raw.split('\n');
    for (const rule of policy.rules || []) {
      const regex = new RegExp(rule.pattern, 'ig');
      lines.forEach((line, index) => {
        regex.lastIndex = 0;
        let match;
        while ((match = regex.exec(line)) !== null) {
          violations.push({
            file: path.relative(ctx.contentRoot, filePath).split(path.sep).join('/'),
            line: index + 1,
            ruleId: rule.id,
            matchedText: match[0],
            message: rule.message
          });
        }
      });
    }
  }

  const reportDir = path.join(ctx.artifactsDir || path.join(ctx.root, 'artifacts'), 'extensions', 'tone-policy');
  await mkdir(reportDir, { recursive: true });
  await writeFile(
    path.join(reportDir, 'report.json'),
    JSON.stringify({
      generatedAt: new Date().toISOString(),
      extension: 'tone-policy',
      filesScanned: files.length,
      violations
    }, null, 2) + '\n',
    'utf8'
  );

  if (policy.failOnViolation !== false && violations.length) {
    throw new Error(`Tone policy failed with ${violations.length} violation(s).`);
  }

  return {
    report: 'extensions/tone-policy/report.json',
    violations: violations.length,
    status: violations.length ? 'warn' : 'ok'
  };
}

async function readPolicy() {
  const policyPath = path.join(EXTENSION_DIR, 'policy.json');
  return JSON.parse(await readFile(policyPath, 'utf8'));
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
