const { syncNdrs } = require("./ndr.service");
const POLLING_INTERVAL =
  Number(process.env.NDR_POLL_INTERVAL_MS) || 5 * 60 * 1000;
  
let isRunning = false;
let pollingTimer = null;

async function runNdrPolling() {
  if (isRunning) return { skipped: true };
  isRunning = true;
  try {
    const result = await syncNdrs();
    console.log("NDR polling completed:", result);
    return result;
  } catch (error) {
    console.error("NDR polling failed:", error.message);
    return { error: error.message };
  } finally {
    isRunning = false;
  }
}

function startNdrPolling() {
  if (pollingTimer) return;
  runNdrPolling();
  pollingTimer = setInterval(runNdrPolling, POLLING_INTERVAL);
  pollingTimer.unref?.();
}

function stopNdrPolling() {
  if (pollingTimer) clearInterval(pollingTimer);
  pollingTimer = null;
}

module.exports = { startNdrPolling, stopNdrPolling, runNdrPolling };
