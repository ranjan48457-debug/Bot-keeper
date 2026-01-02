
const express = require('express');
const path = require('path');
const fetch = require('node-fetch');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '.')));

// Server-side ping endpoint
app.get('/api/ping', async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: 'URL required' });

  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'BotKeeper-24/7-Watchdog-v4' },
      timeout: 10000
    });
    res.json({ status: 'success', httpStatus: response.status });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`BotKeeper Server running on port ${PORT}`);
});
