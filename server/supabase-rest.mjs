import { HttpError } from './security.mjs';
import { readSessionToken } from './session.mjs';

function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new HttpError(503, 'Supabase is not configured.');
  return { url, anonKey };
}

async function request(url, { method = 'GET', headers = {}, body } = {}) {
  let response;
  try { response = await fetch(url, { method, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }); }
  catch { throw new HttpError(503, 'Data service is unavailable.'); }
  if (!response.ok) {
    if (response.status === 401) throw new HttpError(401, 'Sign in is required.');
    if (response.status === 403) throw new HttpError(403, 'You do not have permission for this record.');
    throw new HttpError(503, 'Data service is temporarily unavailable.');
  }
  if (response.status === 204) return null;
  return response.json();
}

export function accessToken(req) {
  const token = readSessionToken(req);
  if (!token) throw new HttpError(401, 'Sign in is required.');
  return token;
}

export async function supabaseRest(req, path, { method = 'GET', body, prefer } = {}) {
  const { url, anonKey } = config();
  return request(`${url}/rest/v1/${path}`, { method, body, headers: { apikey: anonKey, Authorization: `Bearer ${accessToken(req)}`, Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(prefer ? { Prefer: prefer } : {}) } });
}

const catalogQuery = 'problems?select=id,slug,title,summary,difficulty,estimated_minutes,topics!problems_primary_topic_id_fkey(name),problem_versions!inner(id,version,statement,constraints_json,time_limit_ms,memory_limit_mb,runner_version,public_examples(ordinal,input_text,output_text,explanation),language_templates(language,source))&published_at=not.is.null&retired_at=is.null&problem_versions.published_at=not.is.null&order=title.asc';
export const REQUIRED_LAUNCH_LANGUAGES = Object.freeze(['Python 3.12', 'JavaScript (Node 20)', 'Java 21', 'C++ 23']);

export function isCompletePublicProblemVersion(version) {
  if (!version || typeof version.statement !== 'string' || version.statement.trim().length < 20) return false;
  if (!Array.isArray(version.constraints_json) || version.constraints_json.length < 1) return false;
  const hasPublicExample = Array.isArray(version.public_examples) && version.public_examples.some((example) =>
    typeof example?.input_text === 'string' && example.input_text.trim() &&
    typeof example?.output_text === 'string' && example.output_text.trim()
  );
  if (!hasPublicExample) return false;
  const templateLanguages = new Set((version.language_templates || [])
    .filter((template) => typeof template?.source === 'string' && template.source.trim())
    .map((template) => template.language));
  return REQUIRED_LAUNCH_LANGUAGES.every((language) => templateLanguages.has(language));
}

export function normalizeCatalog(rows) {
  return rows.map((problem) => {
    const versions = (problem.problem_versions || []).map((version) => ({
      id: version.id, version: version.version, statement: version.statement,
      constraints: version.constraints_json, timeLimitMs: version.time_limit_ms,
      memoryLimitMb: version.memory_limit_mb, runnerVersion: version.runner_version,
      examples: [...(version.public_examples || [])].sort((left, right) => left.ordinal - right.ordinal),
      templates: [...(version.language_templates || [])].sort((left, right) => left.language.localeCompare(right.language))
    })).filter((version) => isCompletePublicProblemVersion({
      ...version,
      constraints_json: version.constraints,
      public_examples: version.examples,
      language_templates: version.templates
    })).sort((left, right) => right.version - left.version);
    return {
      id: problem.slug,
      title: problem.title,
      desc: problem.summary,
      difficulty: problem.difficulty,
      time: `${problem.estimated_minutes} min`,
      topic: problem.topics?.name || 'General',
      versions
    };
  }).filter((problem) => problem.versions.length > 0);
}
export async function catalogFromDatabase(req) { return normalizeCatalog(await supabaseRest(req, catalogQuery)); }
export async function publicCatalogFromDatabase() {
  const { url, anonKey } = config();
  return normalizeCatalog(await request(`${url}/rest/v1/${catalogQuery}`, { headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, Accept: 'application/json' } }));
}

export async function profileFromDatabase(req, userId) {
  const rows = await supabaseRest(req, `user_profiles?select=user_id,display_name,target_role,preferred_languages,mentor_insights_consent&user_id=eq.${encodeURIComponent(userId)}&limit=1`);
  return rows[0] || null;
}
