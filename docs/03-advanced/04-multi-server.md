# Multi-Server Architecture

## 📖 Multiple Servers ချိတ်ဆက်ခြင်း

AI application တစ်ခုတွင် MCP server အများအပြားကို တစ်ပြိုင်နက် ချိတ်ဆက်နိုင်ပါသည်။

## 🏗️ Architecture Patterns

### Pattern 1: Independent Servers

```
┌─────────────────────────────────┐
│           Host (Claude)         │
│  ┌─────────┐  ┌─────────┐      │
│  │ Client 1│  │ Client 2│      │
│  └────┬────┘  └────┬────┘      │
└───────┼────────────┼───────────┘
        │            │
   ┌────▼────┐  ┌────▼────┐
   │ Files   │  │ Database│
   │ Server  │  │ Server  │
   └─────────┘  └─────────┘
```

### Pattern 2: Orchestrator

```
┌──────────────────────────────────┐
│            Host                  │
│  ┌──────────────────────┐       │
│  │    Orchestrator       │       │
│  │    Client             │       │
│  └──────────┬───────────┘       │
└─────────────┼───────────────────┘
              │
   ┌──────────┼──────────┐
   │          │          │
┌──▼──┐  ┌───▼───┐  ┌───▼───┐
│ API │  │ DB    │  │ Cache │
└─────┘  └───────┘  └───────┘
```

## 💻 Implementation

### Claude Desktop Config

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "node",
      "args": ["/servers/filesystem/build/index.js"],
      "env": {
        "ROOT_DIR": "/home/user/documents"
      }
    },
    "database": {
      "command": "node",
      "args": ["/servers/database/build/index.js"],
      "env": {
        "DB_URL": "postgresql://localhost/mydb"
      }
    },
    "web-search": {
      "command": "node",
      "args": ["/servers/web-search/build/index.js"],
      "env": {
        "SEARCH_API_KEY": "your-key"
      }
    }
  }
}
```

### Multi-Server Client

```typescript
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

// Server configurations
const serverConfigs = [
  { name: "files", command: "node", args: ["./servers/files.js"] },
  { name: "db", command: "node", args: ["./servers/db.js"] },
  { name: "api", command: "node", args: ["./servers/api.js"] },
];

// Clients ဖန်တီးခြင်း
const clients: Map<string, Client> = new Map();

for (const config of serverConfigs) {
  const transport = new StdioClientTransport({
    command: config.command,
    args: config.args,
  });

  const client = new Client(
    { name: `client-${config.name}`, version: "1.0.0" },
    { capabilities: {} }
  );

  await client.connect(transport);
  clients.set(config.name, client);
}

// Tools call ခြင်း
const filesClient = clients.get("files")!;
const dbClient = clients.get("db")!;

// File read
const fileResult = await filesClient.callTool({
  name: "read_file",
  arguments: { path: "/path/to/file" },
});

// Database query
const dbResult = await dbClient.callTool({
  name: "query",
  arguments: { sql: "SELECT * FROM users" },
});
```

## 🔄 Tool Routing

```typescript
// Tool name prefix ဖြင့် routing
function routeToolCall(toolName: string, args: any) {
  const [serverName, actualTool] = toolName.split(".");

  const client = clients.get(serverName);
  if (!client) {
    throw new Error(`Server "${serverName}" not found`);
  }

  return client.callTool({
    name: actualTool,
    arguments: args,
  });
}

// Usage
const result = await routeToolCall("files.read_file", {
  path: "/path/to/file",
});
```

## 📊 Aggregated Tool List

```typescript
// All tools from all servers
async function getAllTools() {
  const allTools = [];

  for (const [serverName, client] of clients) {
    const { tools } = await client.listTools();

    for (const tool of tools) {
      allTools.push({
        ...tool,
        name: `${serverName}.${tool.name}`,
        server: serverName,
      });
    }
  }

  return allTools;
}
```

## 📝 အနှစ်ချုပ်

- **Multiple servers** ကို တစ်ပြိုင်နက် ချိတ်ဆက်နိုင်သည်
- **Tool routing** ဖြင့် requests များကို server အလိုက် ပို့သည်
- **Aggregation** ဖြင့် all tools/resources စုစည်းသည်
- **Claude Desktop config** တွင် servers အများအပြား configure လုပ်နိုင်သည်

## ⏭️ နောက်တစ်ဆင့်

[Performance Optimization](05-performance.md) တွင် optimization techniques များကို လေ့လာပါ။
