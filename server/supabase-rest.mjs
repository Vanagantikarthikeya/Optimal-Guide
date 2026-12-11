import { HttpError } from './security.mjs';

function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new HttpError(503, 'Supabase is not configured.');
  return { url, anonKey };
}

export function accessToken(req) {
  const match = /^Bearer\s+(.+)$/i.exec(String(req.headers.authorization || ''));
  if (!match) throw new HttpError(401, 'Sign in is required.');
  return match[1];
}

export async function supabaseRest(req, path, { method = 'GET', body, prefer } = {}) {
  const { url, anonKey } = config();
  let response;
  try {
    response = await fetch(`${url}/rest/v1/${path}`, {
      method,
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${accessToken(req)}`,
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(prefer ? { Prefer: prefer } : {})
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
  } catch { throw new HttpError(503, 'Data service is unavailable.'); }
  if (!response.ok) {
    if (response.status === 401) throw new HttpError(401, 'Sign in is required.');
    if (response.status === 403) throw new HttpError(403, 'You do not have permission for this record.');
    throw new HttpError(503, 'Data service is temporarily unavailable.');
  }
  if (response.status === 204) return null;
  return response.json();
}

export async function catalogFromDatabase(req) {
  const rows = await supabaseRest(req, 'problems?select=id,slug,title,summary,difficulty,estimated_minutes,topics!problems_primary_topic_id_fkey(name),problem_versions!inner(id,version,statement,constraints_json,time_limit_ms,memory_limit_mb,runner_version,public_examples(ordinal,input_text,output_text,explanation),language_templates(language,source))&published_at=not.is.null&retired_at=is.null&problem_versions.published_at=not.is.null&order=title.asc');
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

export async function profileFromDatabase(req, userId) {
  const rows = await supabaseRest(req, `user_profiles?select=user_id,display_name,target_role,preferred_languages,mentor_insights_consent&user_id=eq.${encodeURIComponent(userId)}&limit=1`);
  return rows[0] || null;
}
