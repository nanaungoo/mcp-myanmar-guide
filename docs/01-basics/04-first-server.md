# ပထမဆုံး MCP Server

## 🎯 ရည်ရွယ်ချက်

ဒီသင်ခန်းစာတွင် "Hello World" MCP server တစ်ခု ရေးပါမည်။

## 📁 Project ဖန်တီးခြင်း

```bash
mkdir my-first-mcp-server
cd my-first-mcp-server
npm init -y
npm install @modelcontextprotocol/sdk zod
npm install -D typescript @types/node tsx
```

## 📄 Source Code

### `src/index.ts`

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// Server ဖန်တီးခြင်း
const server = new McpServer({
  name: "hello-world-server",
  version: "1.0.0",
});

// ===== Tool: hello =====
// ရိုးရှင်းသော greeting tool
server.tool(
  "hello",
  "နာမည်ဖြင့် hello message ပြန်ပေးသည်",
  {
    name: z.string().describe("နာမည်"),
  },
  async ({ name }) => {
    return {
      content: [
        {
          type: "text",
          text: `မင်္ဂလာပါ ${name}! MCP Server မှ ကြိုဆိုပါသည်။ 🎉`,
        },
      ],
    };
  }
);

// ===== Tool: add =====
// ကိန်းဂဏန်း နှစ်ခု ပေါင်းခြင်း
server.tool(
  "add",
  "ကိန်းဂဏန်း နှစ်ခုကို ပေါင်းပေးသည်",
  {
    a: z.number().describe("ပထမ ကိန်း"),
    b: z.number().describe("ဒုတိယ ကိန်း"),
  },
  async ({ a, b }) => {
    return {
      content: [
        {
          type: "text",
          text: `${a} + ${b} = ${a + b}`,
        },
      ],
    };
  }
);

// ===== Resource: server-info =====
// Server အကြောင်း အချက်အလက်
server.resource(
  "server-info",
  "info://server",
  async (uri) => ({
    contents: [
      {
        uri: uri.href,
        text: JSON.stringify(
          {
            name: "hello-world-server",
            version: "1.0.0",
            description: "MCP သင်ခန်းစာအတွက် ပထမဆုံး server",
            tools: ["hello", "add"],
            resources: ["server-info"],
          },
          null,
          2
        ),
        mimeType: "application/json",
      },
    ],
  })
);

// ===== Prompt: greeting =====
// Greeting prompt template
server.prompt(
  "greeting",
  "နာမည်ဖြင့် formal greeting ဖန်တီးပေးသည်",
  {
    name: z.string().describe("နာမည်"),
    language: z.string().optional().describe("ဘာသာစကား (myanmar/english)"),
  },
  async ({ name, language }) => {
    const lang = language || "myanmar";
    const greeting =
      lang === "myanmar"
        ? `မင်္ဂလာပါ ${name} ခင်ဗျာ/ရှင့်`
        : `Hello ${name}`;

    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: greeting,
          },
        },
      ],
    };
  }
);

// Server ကို start လုပ်ခြင်း
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("🚀 Hello World MCP Server စတင်ပြီ!");
}

main().catch(console.error);
```

## 🔨 Build နှင့် Run

### Build Script

```json
// package.json
{
  "name": "my-first-mcp-server",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "build": "tsc",
    "start": "node build/index.js",
    "dev": "npx tsx src/index.ts"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "latest",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "@types/node": "^20.0.0",
    "tsx": "^4.0.0"
  }
}
```

### Run ခြင်း

```bash
# Build
npm run build

# Run
npm start

# Development mode
npm run dev
```

## 🧪 စမ်းသပ်ခြင်း

### Claude Desktop ဖြင့် စမ်းသပ်ခြင်း

Config file တွင် ထည့်ပါ:

```json
{
  "mcpServers": {
    "hello-world": {
      "command": "node",
      "args": ["/absolute/path/to/my-first-mcp-server/build/index.js"]
    }
  }
}
```

ပြီးလျှင် Claude Desktop ကို restart လုပ်ပြီး:
- "hello tool ကို သုံးပြီး Aung ဆိုတဲ့နာမည်ကို hello ပြောပါ" ဟု မေးကြည့်ပါ
- "add tool ဖြင့် ၁၂၃ နှင့် ၄၅၆ ကို ပေါင်းပါ" ဟု မေးကြည့်ပါ

### MCP Inspector ဖြင့် စမ်းသပ်ခြင်း

```bash
npx @modelcontextprotocol/inspector node build/index.js
```

Browser တွင် http://localhost:5173 ကို ဖွင့်ပြီး tools, resources, prompts များကို စမ်းကြည့်နိုင်သည်။

## 🔍 Code ရှင်းလင်းချက်

### Server ဖန်တီးခြင်း
```typescript
const server = new McpServer({
  name: "hello-world-server",  // Server နာမည်
  version: "1.0.0",            // Version
});
```

### Tool ဖန်တီးခြင်း
```typescript
server.tool(
  "tool-name",        // Tool နာမည်
  "description",      // ဖော်ပြချက်
  { /* schema */ },   // Input parameters (Zod)
  async (params) => { // Handler function
    return { content: [...] };
  }
);
```

### Resource ဖန်တီးခြင်း
```typescript
server.resource(
  "resource-name",    // Resource နာမည်
  "uri://template",   // URI
  async (uri) => ({   // Handler function
    contents: [...]
  })
);
```

### Prompt ဖန်တီးခြင်း
```typescript
server.prompt(
  "prompt-name",      // Prompt နာမည်
  "description",      // ဖော်ပြချက်
  { /* schema */ },   // Input parameters
  async (params) => { // Handler function
    return { messages: [...] };
  }
);
```

## 📝 အနှစ်ချုပ်

- **McpServer** class ဖြင့် server ဖန်တီးသည်
- **server.tool()** ဖြင့် tools များ သတ်မှတ်သည်
- **server.resource()** ဖြင့် resources များ သတ်မှတ်သည်
- **server.prompt()** ဖြင့် prompts များ သတ်မှတ်သည်
- **StdioServerTransport** ဖြင့် stdin/stdout မှတစ်ဆင့် communication လုပ်သည်

## ⏭️ နောက်တစ်ဆင့်

[Core Primitives](05-primitives.md) တွင် Tools, Resources, Prompts ကို အသေးစိတ် လေ့လာပါ။
