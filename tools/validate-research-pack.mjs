#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const pack = process.argv[process.argv.indexOf('--pack') + 1];
const output = process.argv[process.argv.indexOf('--output') + 1] || 'reports/content-validation.json';
if (!pack) throw new Error('Pass --pack <research-pack-path>.');
const read = (file) => JSON.parse(readFileSync(resolve(pack, file), 'utf8'));
const recommended = read('catalog/recommended_first_batch.json');
const records = read('catalog/exercism_catalog.json').records;
const labels = { python: 'Python 3.12', javascript: 'JavaScript (Node 20)', java: 'Java 21', cpp: 'C++ 23' };
const problems = recommended.map((candidate) => {
  const record = records.find((item) => item.id === candidate.id);
  const languages = candidate.languages.map((key) => {
    const track = record?.tracks?.[key]; const roles = track?.file_roles || {};
    const paths = [...(roles.solution || []), ...(roles.test || []), ...(roles.example || [])];
    const sourceFilesPresent = paths.length > 0 && paths.every((path) => existsSync(resolve(pack, path)));
    return { language: labels[key], passed: 0, failed: 0, errors: sourceFilesPresent ? ['BLOCKED: requires an OG stdin/stdout wrapper and independently generated private suite before trusted execution.'] : ['BLOCKED: referenced track files are missing.'], status: 'BLOCKED' };
  });
  return { id: candidate.id, name: candidate.title, license: record?.license || 'UNKNOWN', canonicalPublicCaseCount: record?.canonical_case_count || 0, sourceFilesPresent: languages.every((item) => item.errors[0] !== 'BLOCKED: referenced track files are missing.'), publicationStatus: 'BLOCKED', languages };
});
const report = { generatedAt: new Date().toISOString(), mode: 'structural-prejudge', productionJudgeOperational: false, summary: { total: problems.length, published: 0, blocked: problems.length }, problems, note: 'This report intentionally does not claim reference/test execution. Run only trusted, wrapped references in an isolated worker before changing status.' };
mkdirSync(resolve(output, '..'), { recursive: true }); writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report.summary));
