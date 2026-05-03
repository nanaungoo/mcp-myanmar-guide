# Authentication နှင့် Security

## 📖 Security in MCP

MCP server များသည် external services များနှင့် ချိတ်ဆက်သောကြောင့် security သည် အလွန်အရေးကြီးပါသည်။

## 🔐 Authentication Methods

### 1. API Keys

```typescript
// Environment variable မှ API key ဖတ်ခြင်
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable လိုအပ်သည်");
}

server.tool(
  "api-call",
  "API call လုပ်ခြင်း",
  { endpoint: z.string() },
  async ({ endpoint }) => {
    const response = await fetch(`https://api.example.com/${endpoint}`, {
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
      },
    });

    const data = await response.json();
    return {
      content: [{ type: "text", text: JSON.stringify(data) }],
    };
  }
);
```

### 2. OAuth 2.0

```typescript
import { OAuthClientProvider } from "@modelcontextprotocol/sdk/client/auth.js";

// OAuth configuration
const oauthProvider: OAuthClientProvider = {
  getRedirectUrl: () => "http://localhost:3000/callback",
  getClientInformation: () => ({
    client_id: "my-client-id",
    client_secret: "my-client-secret",
  }),
  async saveTokens(tokens) {
    // Token storage
    await saveToDatabase(tokens);
  },
  async getTokens() {
    // Token retrieval
    return await getFromDatabase();
  },
};

// Client with OAuth
const client = new Client(
  { name: "oauth-client", version: "1.0.0" },
  { capabilities: {} }
);

await client.connect(transport, { authProvider: oauthProvider });
```

### 3. Token-based Authentication

```typescript
// JWT Token validation
import jwt from "jsonwebtoken";

server.tool(
  "protected-action",
  "Protected resource access",
  { token: z.string() },
  async ({ token }) => {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!);

      // Token valid - proceed
      const result = await performProtectedAction(decoded.userId);

      return {
        content: [{ type: "text", text: JSON.stringify(result) }],
      };
    } catch (error) {
      return {
        isError: true,
        content: [{
          type: "text",
          text: "Token မှားနေသည် သို့မဟုတ် သက်တမ်းကုန်သွားသည်",
        }],
      };
    }
  }
);
```

## 🛡️ Security Best Practices

### 1. Input Validation

```typescript
import { z } from "zod";

// Strong validation
server.tool(
  "safe-tool",
  "Input validation ပါသော tool",
  {
    // String sanitization
    text: z.string()
      .min(1, "Text အနည်းဆုံး 1 character")
      .max(10000, "Text အများဆုံး 10000 characters")
      .transform(s => s.trim()),

    // Number validation
    count: z.number()
      .int("Integer ဖြစ်ရမည်")
      .min(1, "အနည်းဆုံး 1")
      .max(100, "အများဆုံး 100"),

    // URL validation
    url: z.string()
      .url("URL format မှားနေသည်")
      .refine(
        (url) => url.startsWith("https://"),
        "HTTPS သာ ခွင့်ပြုသည်"
      ),

    // Path validation (prevent directory traversal)
    path: z.string()
      .refine(
        (p) => !p.includes(".."),
        "Directory traversal ခွင့်မပြု"
      ),
  },
  async ({ text, count, url, path }) => {
    // Safe processing
    return {
      content: [{ type: "text", text: "Success" }],
    };
  }
);
```

### 2. Rate Limiting

```typescript
const rateLimiter = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(clientId: string, limit: number = 100): boolean {
  const now = Date.now();
  const record = rateLimiter.get(clientId);

  if (!record || now > record.resetTime) {
    rateLimiter.set(clientId, { count: 1, resetTime: now + 60000 });
    return true;
  }

  if (record.count >= limit) {
    return false;
  }

  record.count++;
  return true;
}

server.tool(
  "rate-limited-tool",
  "Rate limited tool",
  { input: z.string() },
  async ({ input }) => {
    if (!checkRateLimit("client-id")) {
      return {
        isError: true,
        content: [{
          type: "text",
          text: "Rate limit exceeded - 1 minute နောက်မှ ထပ်ကြိုးစားပါ",
        }],
      };
    }

    // Process request
    return {
      content: [{ type: "text", text: "Success" }],
    };
  }
);
```

### 3. Sensitive Data Protection

```typescript
// ❌ Bad - API key in response
server.tool("get-config", "Config ယူခြင်း", {}, async () => ({
  content: [{
    type: "text",
    text: JSON.stringify({ apiKey: process.env.API_KEY }), // မလုပ်ပါနှင့်!
  }],
}));

// ✅ Good - Mask sensitive data
server.tool("get-config", "Config ယူခြင်း", {}, async () => ({
  content: [{
    type: "text",
    text: JSON.stringify({
      apiKey: "***REDACTED***",
      endpoint: process.env.API_ENDPOINT,
    }),
  }],
}));
```

### 4. Environment Variables

```typescript
// .env file မှ credentials ဖတ်ခြင်
import dotenv from "dotenv";
dotenv.config();

// Required variables စစ်ဆေးခြင်
const requiredEnvVars = [
  "API_KEY",
  "DATABASE_URL",
  "JWT_SECRET",
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`${envVar} environment variable လိုအပ်သည်`);
  }
}
```

## 🔒 Claude Desktop Security

### Config Security

```json
{
  "mcpServers": {
    "my-server": {
      "command": "node",
      "args": ["/path/to/server.js"],
      "env": {
        "API_KEY": "your-key-here"
      }
    }
  }
}
```

**သတိပြုရန်:**
- Config file ကို **version control မထည့်ပါနှင့်**
- API keys များကို **environment variables** တွင် ထားပါ
- **`.gitignore`** တွင် config file ထည့်ပါ

## 📝 အနှစ်ချုပ်

- **API keys**, **OAuth**, **JWT** authentication methods ရှိသည်
- **Input validation** ကို Zod schema ဖြင့် လုပ်သည်
- **Rate limiting** ဖြင့် abuse ကာကွယ်သည်
- **Sensitive data** ကို mask/encrypt လုပ်သည်

## ⏭️ နောက်တစ်ဆင့်

[Roots နှင့် Discovery](02-roots-discovery.md) တွင် server discovery ကို လေ့လာပါ။
