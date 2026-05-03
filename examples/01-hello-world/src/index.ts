import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// Server ဖန်တီးခြင်း
const server = new McpServer({
  name: "hello-world-server",
  version: "1.0.0",
});

// ===== Tool: hello =====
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
