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
function normalizeCatalog(rows) {
  return rows.map((problem) => ({
    id: problem.slug,
    title: problem.title,
    desc: problem.summary,
    difficulty: problem.difficulty,
    time: `${problem.estimated_minutes} min`,
    topic: problem.topics?.name || 'General',
    versions: (problem.problem_versions || []).map((version) => ({
      id: version.id, version: version.version, statement: version.statement,
      constraints: version.constraints_json, timeLimitMs: version.time_limit_ms,
      memoryLimitMb: version.memory_limit_mb, runnerVersion: version.runner_version,
      examples: version.public_examples || [], templates: version.language_templates || []
    }))
  }));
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
