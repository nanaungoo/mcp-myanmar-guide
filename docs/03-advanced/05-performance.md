# Performance Optimization

## 📖 Performance Tips

MCP server များ၏ performance ကို optimize လုပ်ပုံကို လေ့လာပါမည်။

## ⚡ Caching

### In-Memory Cache

```typescript
const cache = new Map<string, { data: any; expiry: number }>();

function getCached<T>(key: string, ttlMs: number = 60000): T | null {
  const entry = cache.get(key);
  if (!entry || Date.now() > entry.expiry) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCache(key: string, data: any, ttlMs: number = 60000) {
  cache.set(key, {
    data,
    expiry: Date.now() + ttlMs,
  });
}

// Usage
server.tool(
  "get-config",
  "Config ယူခြင်း",
  {},
  async () => {
    const cached = getCached("config");
    if (cached) {
      return { content: [{ type: "text", text: JSON.stringify(cached) }] };
    }

    const config = await loadConfig();
    setCache("config", config, 300000); // 5 min cache

    return { content: [{ type: "text", text: JSON.stringify(config) }] };
  }
);
```

### Resource Caching

```typescript
server.resource(
  "expensive-data",
  "data://expensive",
  async (uri) => {
    const cached = getCached(uri.href, 60000);
    if (cached) {
      return {
        contents: [{
          uri: uri.href,
          text: cached,
          mimeType: "application/json",
        }],
      };
    }

    const data = await fetchExpensiveData();
    setCache(uri.href, JSON.stringify(data));

    return {
      contents: [{
        uri: uri.href,
        text: JSON.stringify(data),
        mimeType: "application/json",
      }],
    };
  }
);
```

## 📦 Batching

```typescript
// Multiple operations batch လုပ်ခြင်း
server.tool(
  "batch-read",
  "ဖိုင်အများအပြား တစ်ပြိုင်နက် ဖတ်ခြင်း",
  { paths: z.array(z.string()) },
  async ({ paths }) => {
    // Parallel execution
    const results = await Promise.allSettled(
      paths.map(path => fs.readFile(path, "utf-8"))
    );

    const contents = results.map((result, i) => ({
      path: paths[i],
      content: result.status === "fulfilled"
        ? result.value
        : `Error: ${result.reason}`,
    }));

    return {
      content: [{
        type: "text",
        text: JSON.stringify(contents, null, 2),
      }],
    };
  }
);
```

## 🔌 Connection Pooling

```typescript
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

server.tool(
  "db-query",
  "Database query",
  { sql: z.string() },
  async ({ sql }) => {
    const client = await pool.connect();
    try {
      const result = await client.query(sql);
      return {
        content: [{
          type: "text",
          text: JSON.stringify(result.rows),
        }],
      };
    } finally {
      client.release();
    }
  }
);
```

## 📊 Performance Monitoring

```typescript
// Execution time tracking
function withTiming<T extends (...args: any[]) => Promise<any>>(
  name: string,
  fn: T
): T {
  return (async (...args: any[]) => {
    const start = performance.now();
    try {
      const result = await fn(...args);
      const duration = performance.now() - start;

      server.server.notification({
        method: "notifications/message",
        params: {
          level: "info",
          logger: "performance",
          message: `${name}: ${duration.toFixed(2)}ms`,
        },
      });

      return result;
    } catch (error) {
      const duration = performance.now() - start;
      server.server.notification({
        method: "notifications/message",
        params: {
          level: "warn",
          logger: "performance",
          message: `${name}: FAILED after ${duration.toFixed(2)}ms`,
        },
      });
      throw error;
    }
  }) as T;
}

// Usage
server.tool(
  "fast-tool",
  "Optimized tool",
  { input: z.string() },
  withTiming("fast-tool", async ({ input }) => {
    // Processing
    return { content: [{ type: "text", text: "Done" }] };
  })
);
```

## 📝 Best Practices Summary

| Technique | ဖော်ပြချက် | Impact |
|-----------|----------|--------|
| **Caching** | Repeat reads avoid | High |
| **Batching** | Parallel operations | High |
| **Connection Pool** | Reuse connections | Medium |
| **Lazy Loading** | Load on demand | Medium |
| **Monitoring** | Track performance | Low |

## 📝 အနှစ်ချုပ်

- **Caching** ဖြင့် repeat requests လျှော့ချသည်
- **Batching** ဖြင့် parallel execution လုပ်သည်
- **Connection pooling** ဖြင့် resource reuse လုပ်သည်
- **Monitoring** ဖြင့် bottlenecks ရှာသည်

## ⏭️ နောက်တစ်ဆင့်

[Production Deployment](06-production.md) တွင် deployment best practices ကို လေ့လာပါ။
