
const BACKEND_URL = 'https://dellivery-rescueai.onrender.com';

export default async function handler(req, res) {
  try {
    const targetUrl = new URL(req.url, BACKEND_URL);

    const headers = { ...req.headers };

    delete headers.host;
    delete headers.connection;
    delete headers['content-length'];

    // Attach secret key only to Ops API requests.
    if (targetUrl.pathname.startsWith('/api/ops')) {
      if (!process.env.OPS_API_KEY) {
        return res.status(500).json({
          success: false,
          message: 'Ops API configuration is missing'
        });
      }

      headers['x-ops-api-key'] = process.env.OPS_API_KEY;
    }

    let body;

    if (!['GET', 'HEAD'].includes(req.method)) {
      const chunks = [];

      for await (const chunk of req) {
        chunks.push(chunk);
      }

      body = Buffer.concat(chunks);
    }

    const response = await fetch(targetUrl, {
      method: req.method,
      headers,
      body
    });

    const responseBody = Buffer.from(
      await response.arrayBuffer()
    );

    res.status(response.status);

    response.headers.forEach((value, key) => {
      if (
        ![
          'content-length',
          'content-encoding',
          'transfer-encoding',
          'connection'
        ].includes(key.toLowerCase())
      ) {
        res.setHeader(key, value);
      }
    });

    return res.send(responseBody);

  } catch (error) {
    console.error('Backend proxy error:', error.message);

    return res.status(502).json({
      success: false,
      message: 'Unable to connect to backend'
    });
  }
}

export const config = {
  api: {
    bodyParser: false
  }
};
