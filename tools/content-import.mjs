#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';

const languageMap = { python: 'Python 3.12', javascript: 'JavaScript (Node 20)', java: 'Java 21', cpp: 'C++ 23' };
const arg = (name) => { const index = process.argv.indexOf(name); return index < 0 ? null : process.argv[index + 1]; };
const pack = arg('--pack'); const scope = arg('--scope') || 'pilot'; const apply = process.argv.includes('--apply');
if (!pack) throw new Error('Usage: node tools/content-import.mjs --pack <content-pack> --scope pilot|recommended [--apply]');
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const path = (...parts) => `${pack.replace(/[\\/]$/, '')}/${parts.join('/')}`;

function pilotPayload() {
  const problem = readJson(path('original_og', 'earliest-nearby-repeat', 'problem.json'));
  const examples = readJson(path('original_og', 'earliest-nearby-repeat', problem.examples_file));
  const templates = Object.entries(problem.languages).map(([key, details]) => ({
    language: languageMap[key], source: readFileSync(path('original_og', 'earliest-nearby-repeat', details.starter), 'utf8'), source_path: details.starter, adapter_kind: 'stdin_stdout'
  }));
  const missing = templates.filter((entry) => !entry.language || !entry.source.trim()).map((entry) => entry.language || 'unknown');
  const privateFixtureExists = existsSync(path('original_og', 'earliest-nearby-repeat', problem.private_test_file));
  return {
    payload: {
      slug: problem.slug, title: problem.title, summary: 'Return the earliest index whose equal value occurred within a permitted distance.', difficulty: problem.difficulty, estimated_minutes: 20, version: problem.version,
      statement: `${problem.statement}\n\nInput: ${problem.input_format}\nOutput: ${problem.output_format}`,
      constraints: problem.constraints, time_limit_ms: 2000, memory_limit_mb: 256, runner_version: 'og-runner-v1', topics: problem.topics.map((name) => ({ name })), review_status: 'DRAFT',
      provenance: { source_id: problem.id, source_version: String(problem.version), source_url: null, source_commit: null, license: 'Original OG content', attribution: problem.provenance.source, is_original: true },
      examples: examples.map((example, index) => ({ ordinal: index + 1, input: example.stdin, output: example.stdout, explanation: `Expected result: ${example.expected}.` })),
      templates, hints: problem.nova_hints
    },
    report: { sourceId: problem.id, title: problem.title, draft: true, publicExamples: examples.length, templates: templates.map((entry) => entry.language), privateFixtureDetected: privateFixtureExists, missingTemplates: missing, localReferenceVerification: problem.status, judgeVerification: problem.judge_verification }
  };
}

function recommendedReport() {
  const recommended = readJson(path('catalog', 'recommended_first_batch.json'));
  const catalog = readJson(path('catalog', 'exercism_catalog.json')).records;
  const rows = recommended.map((candidate) => {
    const record = catalog.find((item) => item.id === candidate.id);
    const tracks = record?.tracks || {};
    const allTrackFilesPresent = candidate.languages.every((language) => Object.values(tracks[language]?.file_roles || {}).flat().every((relative) => existsSync(path(relative))));
    const hasApproach = candidate.languages.some((language) => (tracks[language]?.approach_article_count || 0) > 0);
    return { id: candidate.id, title: candidate.title, license: record?.license || 'unknown', allFourLanguages: candidate.languages.length === 4, sourceFilesPresent: allTrackFilesPresent, approachMaterialPresent: hasApproach, importStatus: 'BLOCKED_PENDING_WRAPPERS_AND_ISOLATED_JUDGE' };
  });
  return { selected: rows.length, readyToPublish: 0, blocked: rows, reason: 'Upstream tests are public and language exercises use incompatible function/class contracts. OG-private fixtures, wrappers, and isolated-judge validation are required before import.' };
}

if (scope === 'recommended') {
  if (apply) throw new Error('The selected catalog cannot be bulk imported. Review each exercise and create a validated adapter first.');
  console.log(JSON.stringify(recommendedReport(), null, 2));
} else if (scope === 'pilot') {
  const { payload, report } = pilotPayload();
  if (!apply) console.log(JSON.stringify({ mode: 'dry-run', ...report }, null, 2));
  else {
    const url = process.env.SUPABASE_URL?.replace(/\/$/, ''); const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for --apply.');
    const response = await fetch(`${url}/rest/v1/rpc/import_reviewed_problem`, { method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ payload }) });
    if (!response.ok) throw new Error(`Import failed (${response.status}).`);
    console.log(JSON.stringify({ mode: 'applied', ...report, problemVersionId: await response.json() }, null, 2));
  }
} else throw new Error(`Unknown scope: ${scope}`);
