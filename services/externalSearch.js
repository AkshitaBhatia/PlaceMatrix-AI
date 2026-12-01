const axios = require('axios');
require('dotenv').config();

const GOOGLE_CSE_KEY = process.env.GOOGLE_CSE_API_KEY;
const GOOGLE_CSE_CX = process.env.GOOGLE_CSE_CX;
const LLM_API_URL = process.env.LLM_API_URL; // optional generic LLM endpoint
const LLM_API_KEY = process.env.LLM_API_KEY;

async function queryGoogleCSE(query, options = {}) {
  if (!GOOGLE_CSE_KEY || !GOOGLE_CSE_CX) {
    throw new Error('Google Custom Search credentials not configured (GOOGLE_CSE_API_KEY, GOOGLE_CSE_CX)');
  }

  const params = {
    key: GOOGLE_CSE_KEY,
    cx: GOOGLE_CSE_CX,
    q: query,
    num: options.num || 5
  };

  const res = await axios.get('https://www.googleapis.com/customsearch/v1', { params });
  const items = (res.data.items || []).map(i => ({ title: i.title, snippet: i.snippet, link: i.link }));
  return { provider: 'google_cse', query, results: items };
}

async function queryLLM(query, options = {}) {
  if (!LLM_API_URL) throw new Error('LLM_API_URL not configured');

  const headers = {};
  if (LLM_API_KEY) headers['Authorization'] = `Bearer ${LLM_API_KEY}`;

  const body = {
    prompt: query,
    max_tokens: options.max_tokens || 512
  };

  const res = await axios.post(LLM_API_URL, body, { headers });
  return { provider: 'llm', query, response: res.data };
}

module.exports = {
  queryGoogleCSE,
  queryLLM
};
