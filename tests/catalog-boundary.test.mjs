import { strict as assert } from 'node:assert';
import { REQUIRED_LAUNCH_LANGUAGES, normalizeCatalog } from '../server/supabase-rest.mjs';

const completeVersion = {
  id: 'version-ready', version: 1, statement: 'Return the target index in a sorted integer array, or return minus one when absent.',
  constraints_json: ['The array is sorted.', 'Values are unique.'], time_limit_ms: 2000, memory_limit_mb: 256, runner_version: 'og-runner-v1',
  public_examples: [{ ordinal: 2, input_text: '3, 8', output_text: '1', explanation: 'Eight is at index one.' }, { ordinal: 1, input_text: '1, 8', output_text: '-1', explanation: 'Eight is absent.' }],
  language_templates: REQUIRED_LAUNCH_LANGUAGES.map((language) => ({ language, source: `starter for ${language}` }))
};

const rows = [{ slug: 'ready-problem', title: 'Ready Problem', summary: 'A complete learner-facing practice problem.', difficulty: 'Easy', estimated_minutes: 15, topics: { name: 'Arrays' }, problem_versions: [completeVersion] }];
const catalog = normalizeCatalog(rows);
assert.equal(catalog.length, 1);
assert.equal(catalog[0].versions[0].examples[0].ordinal, 1);
assert.deepEqual(catalog[0].versions[0].templates.map((template) => template.language).sort(), [...REQUIRED_LAUNCH_LANGUAGES].sort());

const incompleteTemplate = structuredClone(rows);
incompleteTemplate[0].problem_versions[0].language_templates.pop();
assert.deepEqual(normalizeCatalog(incompleteTemplate), [], 'a problem missing one launch template must not be public');

const incompleteExample = structuredClone(rows);
incompleteExample[0].problem_versions[0].public_examples = [];
assert.deepEqual(normalizeCatalog(incompleteExample), [], 'a problem without a public example must not be public');

console.log('PASS: public catalogue exposes only complete learner-ready versions.');
