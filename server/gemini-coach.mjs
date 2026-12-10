const models = { mentor: 'gemini-3.5-flash-lite', code_review: 'gemini-3.8-flash' };
const stages = new Set(['concept', 'approach', 'pseudocode', 'explanation']);

export async function createGeminiHint({ stage, problem, learnerMessage, language, learnerSession = null, mode = 'mentor', code = '' }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY is not configured.');
  if (!stages.has(stage)) throw new Error('Invalid hint stage.');
  const selectedModel = models[mode] || models.mentor;
  const system = mode==='code_review' ? 'You are Nova, a careful DSA code-review mentor. Explain likely bugs, edge cases, complexity, and improvements without claiming a verdict or exposing hidden tests. Do not provide a full replacement solution. Return plain text under 220 words.' : 'You are Nova, an encouraging DSA learning coach. Give exactly one ' + stage + '-level hint. Never reveal hidden tests, never claim code passed, and never provide a complete copy-paste solution. Ask the learner to reason about a next step. Return plain text under 180 words.';
  const sessionContext = learnerSession ? '\nMentor context from current OG session only: ' + JSON.stringify(learnerSession).slice(0, 1400) : '';
  const context = 'Problem: ' + problem.title + '\nTopic: ' + problem.topic + '\nDifficulty: ' + problem.difficulty + '\nLanguage: ' + language + '\nPublic statement: ' + problem.statement + '\nLearner message: ' + learnerMessage.slice(0, 1200) + (mode==='code_review' ? '\nLearner code:\n' + code.slice(0, 10000) : '') + sessionContext;
  const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + selectedModel + ':generateContent';
  const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: context }] }], generationConfig: { temperature: mode==='code_review'?0.2:0.45, maxOutputTokens: mode==='code_review'?420:240 } }) });
  if (!response.ok) throw new Error('Gemini request failed with status ' + response.status);
  const payload = await response.json();
  const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
  if (!text) throw new Error('Gemini returned no coaching text.');
  return text;
}
