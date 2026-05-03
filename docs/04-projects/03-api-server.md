# API Integration Server Project

## 🎯 ရည်ရွယ်ချက်

REST API ကို MCP server ဖြင့် wrap လုပ်ပြီး AI က API calls များ လုပ်နိုင်အောင် လုပ်ပါမည်။

## 💻 Implementation

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const API_BASE = process.env.API_BASE || "https://api.example.com";
const API_KEY = process.env.API_KEY;

const server = new McpServer({
  name: "api-server",
  version: "1.0.0",
});

// Generic API call tool
server.tool(
  "api-get",
  "API GET request ပို့သည်",
  {
    endpoint: z.string().describe("API endpoint"),
    params: z.record(z.string()).optional().describe("Query parameters"),
  },
  async ({ endpoint, params }) => {
    try {
      const url = new URL(`${API_BASE}/${endpoint}`);
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          url.searchParams.append(key, value);
        });
      }

      const response = await fetch(url.toString(), {
        headers: {
          "Authorization": `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      return {
        content: [{
          type: "text",
          text: JSON.stringify(data, null, 2),
        }],
      };
    } catch (error) {
      return {
        isError: true,
        content: [{ type: "text", text: `Error: ${error.message}` }],
      };
    }
  }
);

// POST request tool
server.tool(
  "api-post",
  "API POST request ပို့သည်",
  {
    endpoint: z.string().describe("API endpoint"),
    body: z.record(z.any()).describe("Request body"),
  },
  async ({ endpoint, body }) => {
    try {
      const response = await fetch(`${API_BASE}/${endpoint}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();

      return {
        content: [{
          type: "text",
          text: JSON.stringify(data, null, 2),
        }],
      };
    } catch (error) {
      return {
        isError: true,
        content: [{ type: "text", text: `Error: ${error.message}` }],
      };
    }
  }
);

// Resource: API Status
server.resource(
  "api-status",
  "api://status",
  async (uri) => {
    try {
      const response = await fetch(`${API_BASE}/health`);
      const data = await response.json();

      return {
        contents: [{
          uri: uri.href,
          text: JSON.stringify(data, null, 2),
          mimeType: "application/json",
        }],
      };
    } catch (error) {
      return {
        contents: [{
          uri: uri.href,
          text: JSON.stringify({ status: "unreachable", error: error.message }),
          mimeType: "application/json",
        }],
      };
    }
  }
);

// Start
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("🌐 API MCP Server စတင်ပြီ!");
}

main().catch(console.error);
```

## 🧪 စမ်းသပ်ခြင်း

- "API health status စစ်ဆေးပါ"
- "/users endpoint မှ data ယူပါ"
- "/posts endpoint တွင် post အသစ်ဖန်တီးပါ"

## 📝 အနှစ်ချုပ်

- **GET/POST** request tools များဖြင့် API calls လုပ်နိုင်သည်
- **Query parameters** support ပေးသည်
- **Status resource** ဖြင့် API health check လုပ်နိုင်သည်
- **Error handling** ဖြင့် API errors ကို manage လုပ်သည်
