# Transport Mechanisms

## 📖 Transport ဆိုတာ ဘာလဲ?

Transport သည် Client နှင့် Server ကြား **message ပို့ဆောင်ပေးသော mechanism** ဖြစ်ပါသည်။ MCP တွင် transport အမျိုးမျိုး ရှိပါသည်။

## 🔌 Transport Types

### 1. stdio (Standard I/O)

stdin/stdout မှတစ်ဆင့် communication လုပ်ခြင်း

**အားသာချက်များ:**
- ရိုးရှင်းသည်
- Process management လွယ်ကူသည်
- Local servers အတွက် သင့်လျော်သည်

**အားနည်းချက်များ:**
- Remote access မရ
- Single client သာ

```typescript
// Server
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const transport = new StdioServerTransport();
await server.connect(transport);

// Client
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({
  command: "node",
  args: ["./server.js"],
});
await client.connect(transport);
```

### 2. SSE (Server-Sent Events)

HTTP မှတစ်ဆင့် server → client streaming

**အားသာချက်များ:**
- Remote access ရ
- Multiple clients ရ
- Real-time updates

**အားနည်းချက်များ:**
- HTTP server လိုအပ်သည်
- Connection management ရှုပ်ထွေးသည်

```typescript
// Server
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import express from "express";

const app = express();
const sessions = new Map();

app.get("/sse", (req, res) => {
  const transport = new SSEServerTransport("/messages", res);
  sessions.set(transport.sessionId, transport);
  server.connect(transport);
});

app.post("/messages", (req, res) => {
  const sessionId = req.query.sessionId;
  const transport = sessions.get(sessionId);
  transport.handlePostMessage(req, res);
});

app.listen(3000);
```

### 3. Streamable HTTP

HTTP မှတစ်ဆင့် bidirectional streaming

**အားသာချက်များ:**
- Modern HTTP streaming
- Stateful sessions
- Better performance

```typescript
// Server
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

app.post("/mcp", async (req, res) => {
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID(),
  });
  await server.connect(transport);
  await transport.handleRequest(req, res);
});
```

## 📊 Transport နှိုင်းယှဉ်ချက်

| Feature | stdio | SSE | Streamable HTTP |
|---------|-------|-----|-----------------|
| Remote Access | ❌ | ✅ | ✅ |
| Multiple Clients | ❌ | ✅ | ✅ |
| Setup Complexity | Low | Medium | Medium |
| Performance | High | Medium | High |
| Stateful | ❌ | ✅ | ✅ |
| Bidirectional | ✅ | ❌ | ✅ |

## 🎯 ဘယ်အခါ ဘာကို သုံးမလဲ?

| Scenario | Recommended Transport |
|----------|---------------------|
| Local development | stdio |
| Single-user desktop app | stdio |
| Multi-user server | SSE or Streamable HTTP |
| Real-time applications | SSE |
| Production API | Streamable HTTP |

## 💻 Complete Example - HTTP Server

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express from "express";
import { randomUUID } from "crypto";

const app = express();
app.use(express.json());

const server = new McpServer({
  name: "http-server",
  version: "1.0.0",
});

// Tools, resources, prompts ထည့်ခြင်း
server.tool("hello", "Hello tool", { name: z.string() }, async ({ name }) => ({
  content: [{ type: "text", text: `Hello ${name}!` }],
}));

// MCP endpoint
app.all("/mcp", async (req, res) => {
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID(),
  });

  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

app.listen(3000, () => {
  console.log("MCP HTTP Server running on port 3000");
});
```

## 📝 အနှစ်ချုပ်

- **stdio** - Local, single-client, simple setup
- **SSE** - Remote, multi-client, real-time
- **Streamable HTTP** - Modern, bidirectional, production-ready
- Use case အလိုက် transport ကို ရွေးချယ်ပါ

## ⏭️ နောက်တစ်ဆင့်

[Error Handling နှင့် Logging](06-error-handling.md) တွင် error management ကို လေ့လာပါ။
