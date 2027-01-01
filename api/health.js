// Lightweight deployment probe for Vercel Serverless Functions.
module.exports = function handler(_req, res) {
  res.status(200).json({
    ok: true,
    service: 'az-chart-ai',
    runtime: 'vercel-node',
    kvConfigured: Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN),
    time: new Date().toISOString(),
  });
};
