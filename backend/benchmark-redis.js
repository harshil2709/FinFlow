/**
 * FinFlow Redis vs MongoDB Latency Benchmark
 * Measures cold read (MongoDB Atlas) vs warm cached read (Redis) on GET /api/expenses.
 * Usage: node benchmark-redis.js [baseUrl]
 */
const http = require('http');
const https = require('https');

const BASE_URL = process.argv[2] || 'http://localhost:5000/api';

function requestJson(url) {
  return new Promise((resolve, reject) => {
    const start = performance.now();
    const client = url.startsWith('https') ? https : http;
    const req = client.get(url, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        const elapsedMs = Number((performance.now() - start).toFixed(2));
        try {
          resolve({
            status: res.statusCode,
            cacheHeader: res.headers['x-cache'] || 'N/A',
            elapsedMs,
            json: JSON.parse(body)
          });
        } catch (err) {
          reject(new Error(`Invalid JSON (${res.statusCode}): ${body.slice(0, 120)}`));
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(5000, () => {
      req.destroy(new Error('Request timed out'));
    });
  });
}

async function runBenchmark() {
  console.log(`\n🔍 Checking FinFlow status at ${BASE_URL}/status ...`);
  try {
    const statusRes = await requestJson(`${BASE_URL}/status`);
    console.log(`   DB: ${statusRes.json.dbType} | Redis Connected: ${statusRes.json.redisConnected}`);

    const runs = 5;
    const results = [];
    for (let i = 1; i <= runs; i++) {
      const r = await requestJson(`${BASE_URL}/expenses`);
      results.push(r);
      console.log(
        `   Run #${i}: ${r.elapsedMs} ms (server: ${r.json.latencyMs ?? 'N/A'} ms) | X-Cache: ${r.cacheHeader} | cached=${Boolean(r.json.cached)}`
      );
    }

    const misses = results.filter((r) => !r.json.cached);
    const hits = results.filter((r) => r.json.cached);

    if (misses.length > 0 && hits.length > 0) {
      const avgMiss = misses.reduce((a, b) => a + b.elapsedMs, 0) / misses.length;
      const avgHit = hits.reduce((a, b) => a + b.elapsedMs, 0) / hits.length;
      const reductionPct = (((avgMiss - avgHit) / avgMiss) * 100).toFixed(1);
      console.log(`\n📊 Benchmark Summary:`);
      console.log(`   Avg MongoDB Read (MISS): ${avgMiss.toFixed(2)} ms`);
      console.log(`   Avg Redis Read   (HIT) : ${avgHit.toFixed(2)} ms`);
      console.log(`   Measured Latency Drop  : ${reductionPct}%\n`);
    } else if (!statusRes.json.redisConnected) {
      console.log('\n⚠️ Redis is not currently connected, so all reads served directly from primary storage (fail-open mode verified).\n');
    } else {
      console.log('\nℹ️ All requests returned cached responses (cache was already warm before Run #1).\n');
    }
  } catch (err) {
    console.error(`\n❌ Benchmark failed: ${err.message}`);
    console.error('   Make sure FinFlow backend is running (e.g., docker-compose up or node server.js).\n');
    process.exit(1);
  }
}

runBenchmark();
