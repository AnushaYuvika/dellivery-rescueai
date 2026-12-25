function requireOpsKey(req, res, next) {
  const providedKey = req.headers['x-ops-api-key'];
  const expectedKey = process.env.OPS_API_KEY;

  if (!expectedKey) {
    return res.status(500).json({
      success: false,
      message: 'Operations API key is not configured'
    });
  }

  if (!providedKey || providedKey !== expectedKey) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized'
    });
  }

  next();
}

module.exports = { requireOpsKey };