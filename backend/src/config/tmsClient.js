const axios = require("axios");
const crypto = require("crypto");

const tmsClient = axios.create({
  baseURL: process.env.TMS_BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// One process-wide queue keeps request starts below the 30/minute limit.
const MIN_REQUEST_INTERVAL = 2100;
let nextAllowedTime = 0;
let requestQueue = Promise.resolve();

function waitForRateLimit() {
  const queued = requestQueue.then(async () => {
    const delay = Math.max(0, nextAllowedTime - Date.now());

    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    nextAllowedTime = Date.now() + MIN_REQUEST_INTERVAL;
  });

  requestQueue = queued.catch(() => {});

  return queued;
}

tmsClient.interceptors.request.use(async (config) => {
  await waitForRateLimit();
  config.headers = config.headers || {};

  // A request-specific key (evaluation) wins. On retries, preserve the
  // Authorization header already attached to the original request.
  const suppliedKey = config.apiKey;

  delete config.apiKey;

  if (suppliedKey) {
    config.headers.Authorization = `Bearer ${suppliedKey}`;
  } else if (!config.headers.Authorization && process.env.TMS_API_KEY) {
    config.headers.Authorization = `Bearer ${process.env.TMS_API_KEY}`;
  }

  if (config.method?.toLowerCase() === "post") {
    const hasKey =
      config.headers["Idempotency-Key"] || config.headers["idempotency-key"];
    if (!hasKey) config.headers["Idempotency-Key"] = crypto.randomUUID();
  }
  return config;
});

const MAX_RETRIES = 3;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getRetryDelay(error, retryCount) {
  const retryAfter = error.response?.headers?.["retry-after"];
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) return Math.min(seconds * 1000, 60000);
    const date = new Date(retryAfter).getTime();
    if (Number.isFinite(date))
      return Math.min(Math.max(0, date - Date.now()), 60000);
  }
  return Math.min(1000 * 2 ** retryCount, 8000);
}

function canRetry(config) {

  const method = config.method?.toLowerCase();
  
  if (["get", "head", "options"].includes(method)) return true;
  return Boolean(
    config.headers?.["Idempotency-Key"] || config.headers?.["idempotency-key"],
  );
}

tmsClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const status = error.response?.status;
    // Do not log response bodies, request headers, customer data, or API keys.
    console.error("TMS request error:", {
      status: status || "NETWORK_ERROR",
      method: config?.method?.toUpperCase(),
      url: config?.url,
      message: error.message,
    });
    if (!config) throw error;
    config.__retryCount = config.__retryCount || 0;
    const retryable =
      !error.response || status === 429 || (status >= 500 && status <= 599);
    if (!retryable || !canRetry(config) || config.__retryCount >= MAX_RETRIES)
      throw error;
    config.__retryCount += 1;
    const delay = getRetryDelay(error, config.__retryCount);
    console.warn(
      `TMS request retry ${config.__retryCount}/${MAX_RETRIES} in ${delay}ms`,
    );
    await sleep(delay);
    return tmsClient(config);
  },
);

module.exports = tmsClient;
