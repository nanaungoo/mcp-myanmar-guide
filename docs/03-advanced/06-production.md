# Production Deployment

## 📖 Deployment Best Practices

MCP server များကို production environment တွင် deploy လုပ်ပုံကို လေ့လာပါမည်။

## 🐳 Docker Deployment

### Dockerfile

```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM node:20-alpine AS production
WORKDIR /app

# Security: non-root user
RUN addgroup -g 1001 -S mcp
RUN adduser -S mcp -u 1001
USER mcp

COPY --from=builder --chown=mcp:mcp /app/build ./build
COPY --from=builder --chown=mcp:mcp /app/node_modules ./node_modules
COPY --from=builder --chown=mcp:mcp /app/package.json ./

# Health check
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "process.exit(0)"

CMD ["node", "build/index.js"]
```

### Docker Compose

```yaml
version: '3.8'

services:
  mcp-server:
    build: .
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - API_KEY=${API_KEY}
    restart: unless-stopped
    volumes:
      - ./data:/app/data
    networks:
      - mcp-network

  # Optional: reverse proxy
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - mcp-server
    networks:
      - mcp-network

networks:
  mcp-network:
    driver: bridge
```

## 📊 Monitoring

### Health Check Endpoint

```typescript
import http from "http";

// HTTP server for health checks
const healthServer = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({
      status: "healthy",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      version: "1.0.0",
    }));
  } else {
    res.writeHead(404);
    res.end();
  }
});

healthServer.listen(8080, () => {
  console.log("Health check server running on port 8080");
});
```

### Metrics Collection

```typescript
const metrics = {
  requestCount: 0,
  errorCount: 0,
  totalDuration: 0,
};

function trackMetrics(duration: number, isError: boolean) {
  metrics.requestCount++;
  metrics.totalDuration += duration;
  if (isError) metrics.errorCount++;
}

// Metrics endpoint
healthServer.on("request", (req, res) => {
  if (req.url === "/metrics") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({
      ...metrics,
      avgDuration: metrics.requestCount > 0
        ? metrics.totalDuration / metrics.requestCount
        : 0,
      errorRate: metrics.requestCount > 0
        ? metrics.errorCount / metrics.requestCount
        : 0,
    }));
  }
});
```

## 🔒 Production Security

### Environment Variables

```bash
# .env.production
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@db:5432/mydb
API_KEY=your-secure-api-key
LOG_LEVEL=warn
```

### Security Checklist

- [ ] API keys in environment variables (not code)
- [ ] Non-root Docker user
- [ ] HTTPS enabled
- [ ] Rate limiting configured
- [ ] Input validation active
- [ ] Logging configured
- [ ] Error messages sanitized
- [ ] Health checks working

## 📝 Deployment Checklist

```markdown
## Pre-deployment
- [ ] Tests passing
- [ ] Build successful
- [ ] Environment variables set
- [ ] Database migrations done

## Deployment
- [ ] Docker image built
- [ ] Container started
- [ ] Health check passing
- [ ] Logs clean

## Post-deployment
- [ ] Monitoring active
- [ ] Alerts configured
- [ ] Documentation updated
- [ ] Team notified
```

## 📝 အနှစ်ချုပ်

- **Docker** ဖြင့် containerized deployment
- **Health checks** ဖြင့် uptime monitoring
- **Metrics** ဖြင့် performance tracking
- **Security checklist** ကို လိုက်နာပါ

## ⏭️ နောက်တစ်ဆင့်

[File System Server Project](../04-projects/01-filesystem-server.md) တွင် real-world project ကို လေ့လာပါ။
