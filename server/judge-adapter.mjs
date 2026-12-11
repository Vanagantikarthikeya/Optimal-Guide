import { HttpError } from './security.mjs';

export const RUNNERS = Object.freeze({
  'Python 3.12': 'python-3.12',
  'JavaScript (Node 20)': 'node-20',
  'Java 21': 'java-21',
  'C++ 23': 'cpp-23'
});
const VERDICTS = new Set(['ACCEPTED', 'WRONG_ANSWER', 'COMPILATION_ERROR', 'RUNTIME_ERROR', 'TIME_LIMIT_EXCEEDED', 'MEMORY_LIMIT_EXCEEDED', 'INTERNAL_ERROR']);

export function normalizedVerdict(value) { return VERDICTS.has(value) ? value : 'INTERNAL_ERROR'; }
export function judgeConfigured() { return Boolean(process.env.JUDGE_SERVICE_URL && process.env.JUDGE_SERVICE_TOKEN); }

// The worker receives a submission reference, not test cases. It must run in an
// isolated sandbox and retrieve private suites using its own service credential.
export async function enqueueIsolatedSubmission({ submissionId, language, source, runnerVersion }) {
  if (!judgeConfigured()) throw new HttpError(503, 'Verified submissions are not enabled: the isolated judge is not configured.');
  const runner = RUNNERS[language];
  if (!runner) throw new HttpError(400, 'Unsupported language.');
  let response;
  try {
    response = await fetch(`${process.env.JUDGE_SERVICE_URL.replace(/\/$/, '')}/jobs`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.JUDGE_SERVICE_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionId, runner, runnerVersion, source })
    });
  } catch { throw new HttpError(503, 'The isolated judge is unavailable.'); }
  if (!response.ok) throw new HttpError(503, 'The isolated judge did not accept this submission.');
  const job = await response.json().catch(() => ({}));
  if (!job?.id) throw new HttpError(503, 'The isolated judge returned an invalid job.');
  return { id: job.id };
}
