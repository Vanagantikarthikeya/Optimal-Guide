import { strict as assert } from 'node:assert';
import { RUNNERS, judgeConfigured, normalizedVerdict } from '../server/judge-adapter.mjs';

assert.equal(RUNNERS['Python 3.12'], 'python-3.12');
assert.equal(RUNNERS['C++ 23'], 'cpp-23');
assert.equal(normalizedVerdict('ACCEPTED'), 'ACCEPTED');
assert.equal(normalizedVerdict('not-a-verdict'), 'INTERNAL_ERROR');
const originalUrl = process.env.JUDGE_SERVICE_URL; const originalToken = process.env.JUDGE_SERVICE_TOKEN;
delete process.env.JUDGE_SERVICE_URL; delete process.env.JUDGE_SERVICE_TOKEN;
assert.equal(judgeConfigured(), false);
process.env.JUDGE_SERVICE_URL = originalUrl; process.env.JUDGE_SERVICE_TOKEN = originalToken;
console.log('PASS: judge adapter accepts only fixed runners and normalizes verdicts safely.');
