
const fetch = require('node-fetch');

exports.handler = async (event, context) => {
  const { url } = event.queryStringParameters;

  if (!url) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'No URL provided' }),
    };
  }

  try {
    console.log(`Cloud Engine: Initiating Deep Wake for ${url}...`);
    
    // Mimic a real browser to bypass some basic bot protections
    const response = await fetch(url, { 
      method: 'GET',
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 BotKeeper-Watchdog/3.0',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      },
      timeout: 15000 // 15s timeout
    });
    
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        status: 'success', 
        message: 'Bot Pulse Detected', 
        httpStatus: response.status,
        timestamp: new Date().toISOString() 
      }),
    };
  } catch (error) {
    console.error(`Cloud Engine Error: ${error.message}`);
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        status: 'error', 
        message: 'Bot server could not be reached', 
        error: error.message 
      }),
    };
  }
};
