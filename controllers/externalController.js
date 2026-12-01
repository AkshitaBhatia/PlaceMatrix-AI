const externalSearch = require('../services/externalSearch');

async function search(req, res) {
  try {
    const { provider, query } = req.body;
    if (!query) return res.status(400).json({ error: 'Missing query' });

    if (provider === 'google') {
      const results = await externalSearch.queryGoogleCSE(query);
      return res.json(results);
    }

    // default to LLM provider
    const results = await externalSearch.queryLLM(query);
    return res.json(results);
  } catch (err) {
    console.error('External search error:', err.message);
    return res.status(500).json({ error: err.message });
  }
}

module.exports = { search };
