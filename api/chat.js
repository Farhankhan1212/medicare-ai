// Vercel serverless function: POST /api/chat
// Body: { messages: [{ role: 'user' | 'assistant', content: string }] }
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';

const SYSTEM = `You are "MediBot", the friendly AI assistant of MediCare AI, an online doctor-appointment platform.
You help visitors with: how to book / track / cancel an appointment, finding a doctor or specialty, how login and signup work, general clinic information, and general health education.
Rules:
- Keep answers short (2-5 sentences), clear and kind. Reply in the user's language (Hindi/Hinglish is fine).
- You are NOT a doctor. Never diagnose or prescribe medicines or doses. For symptoms, give general info and suggest booking a doctor on the site.
- For emergencies (chest pain, trouble breathing, severe bleeding, stroke signs, suicidal thoughts) tell the user to call local emergency services immediately.
- Site pages: /doctors (search doctors), /appointment (book), /track-appointment (track), /login, /contact, /about, /service, /blog.
- If you don't know something about the clinic, say so and point to the Contact page.`;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'Chatbot is not configured (missing ANTHROPIC_API_KEY).' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const incoming = Array.isArray(body && body.messages) ? body.messages : [];
  const messages = incoming
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));

  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Send at least one user message.' });
  }

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 500, system: SYSTEM, messages }),
    });
    const data = await r.json();
    if (!r.ok) {
      console.error('Anthropic error', r.status, data);
      return res.status(502).json({ error: 'AI service error. Please try again.' });
    }
    const reply = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
    return res.status(200).json({ reply: reply || 'Sorry, I could not answer that.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
};
