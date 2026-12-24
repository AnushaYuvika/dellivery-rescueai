const axios = require('axios');
const crypto = require('crypto');

const tmsClient = axios.create({
  baseURL: process.env.TMS_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});


// -------------------------------------
// RATE LIMITING
// -------------------------------------


// Allow approximately 28 requests per minute.
// This stays safely below TMS's 30 requests/minute limit.

const MIN_REQUEST_INTERVAL = 2100;

let nextAllowedAt = 0;
let requestQueue = Promise.resolve();

function waitForRateLimit() {
  const request = requestQueue.then(async () => {
    const now = Date.now();
    const delay = Math.max(0, nextAllowedAt - now);

    if (delay > 0) {
      await new Promise(resolve => setTimeout(resolve, delay));
    }

    nextAllowedAt = Date.now() + MIN_REQUEST_INTERVAL;
  });

  requestQueue = request.catch(() => {});

  return request;
}


// ----------------------------------
// REQUEST INTERCEPTOR
// ----------------------------------


tmsClient.interceptors.request.use(async (config) => {
  // 1. Apply rate limiting.
  await waitForRateLimit();

  // 2. Preserve the API key supplied by the caller.
  // Fall back to the environment key when no key is supplied.
  config.headers = config.headers || {};

  const existingAuth =
    config.headers.Authorization ||
    config.headers.authorization;

  if (!existingAuth && process.env.TMS_API_KEY) {
    config.headers.Authorization =
      `Bearer ${process.env.TMS_API_KEY}`;
  }


  // 3. Add an idempotency key to POST write requests.
  // Keep the same key when this request is retried.
  if (config.method?.toLowerCase() === 'post') {
    if (!config.headers['Idempotency-Key']) {
      config.headers['Idempotency-Key'] = crypto.randomUUID();
    }
  }
  return config;
});


// -------------------------------
// RETRY HELPERS
// -------------------------------



const MAX_RETRIES = 3;

function getRetryDelay(error, retryCount) {
  const retryAfter = error.response?.headers?.['retry-after'];

  if (retryAfter) {
    // Retry-After can contain seconds.
    const seconds = Number(retryAfter);

    if (Number.isFinite(seconds)) {
      return Math.max(0, seconds * 1000);
    }

    // It can also contain an HTTP date.
    const retryDate = new Date(retryAfter).getTime();

    if (!Number.isNaN(retryDate)) {
      return Math.max(0, retryDate - Date.now());
    }
  }

  // Exponential backoff: 500ms, 1000ms, 2000ms.
  return 500 * Math.pow(2, retryCount);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}


// -------------------------------
// RESPONSE INTERCEPTOR
// -------------------------------



tmsClient.interceptors.response.use(
  response => response,

  async error => {
    const config = error.config;

    if (!config) {
      return Promise.reject(error);
    }

    config.__retryCount = config.__retryCount || 0;

    const statusCode = error.response?.status;

    // Retry network errors, 429 and 5xx errors only.
    const isNetworkError = !error.response;
    const isRateLimited = statusCode === 429;
    const isServerError = statusCode >= 500 && statusCode <= 599;

    const shouldRetry =
      isNetworkError || isRateLimited || isServerError;

    // GET is naturally safe to retry.
    // POST is retried because it has an Idempotency-Key.
    const method = config.method?.toLowerCase();

    const isSafeToRetry =
      method === 'get' ||
      (method === 'post' &&
        Boolean(config.headers?.['Idempotency-Key']));

    if (
      !shouldRetry ||
      !isSafeToRetry ||
      config.__retryCount >= MAX_RETRIES
    ) {
      return Promise.reject(error);
    }

    config.__retryCount += 1;

    const delay = getRetryDelay(
      error,
      config.__retryCount
    );

    await sleep(delay);

    // Retry the same request with the same configuration
    // and the same Idempotency-Key.
    return tmsClient(config);
  }
);


module.exports = tmsClient;