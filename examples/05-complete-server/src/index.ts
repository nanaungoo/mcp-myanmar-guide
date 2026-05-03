import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";

const server = new McpServer({
  name: "complete-server",
  version: "1.0.0",
});

const WORKSPACE = process.env.WORKSPACE || ".";

// ===== Tools =====

server.tool(
  "read_file",
  "ဖိုင်ဖတ်ခြင်း",
  { path: z.string() },
  async ({ path: filePath }) => {
    try {
      const content = await fs.readFile(path.resolve(WORKSPACE, filePath), "utf-8");
      return { content: [{ type: "text", text: content }] };
    } catch (e: any) {
      return { isError: true, content: [{ type: "text", text: `Error: ${e.message}` }] };
    }
  }
);

server.tool(
  "write_file",
  "ဖိုင်ရေးခြင်း",
  { path: z.string(), content: z.string() },
  async ({ path: filePath, content }) => {
    try {
      const fullPath = path.resolve(WORKSPACE, filePath);
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      await fs.writeFile(fullPath, content, "utf-8");
      return { content: [{ type: "text", text: `✅ ${filePath} ရေးပြီးပါပြီ` }] };
    } catch (e: any) {
      return { isError: true, content: [{ type: "text", text: `Error: ${e.message}` }] };
    }
  }
);

server.tool(
  "list_directory",
  "Directory listing",
  { path: z.string().default(".") },
  async ({ path: dirPath }) => {
    try {
      const entries = await fs.readdir(path.resolve(WORKSPACE, dirPath), { withFileTypes: true });
      const listing = entries.map(e => `${e.isDirectory() ? "📁" : "📄"} ${e.name}`);
      return { content: [{ type: "text", text: listing.join("\n") }] };
    } catch (e: any) {
      return { isError: true, content: [{ type: "text", text: `Error: ${e.message}` }] };
    }
  }
);

server.tool(
  "calculate",
  "Math expression တွက်ချက်ခြင်း",
  { expression: z.string() },
  async ({ expression }) => {
    try {
      // Safe math evaluation
      const sanitized = expression.replace(/[^0-9+\-*/().%\s]/g, "");
      const result = Function(`"use strict"; return (${sanitized})`)();
      return { content: [{ type: "text", text: `${expression} = ${result}` }] };
    } catch (e: any) {
      return { isError: true, content: [{ type: "text", text: `Error: ${e.message}` }] };
    }
  }
);

server.tool(
  "timestamp",
  "လက်ရှိ date/time ပြခြင်း",
  { format: z.enum(["iso", "unix", "human"]).default("human") },
  async ({ format }) => {
    const now = new Date();
    let result: string;
    switch (format) {
      case "iso": result = now.toISOString(); break;
      case "unix": result = String(Math.floor(now.getTime() / 1000)); break;
      default: result = now.toLocaleString("my-MM", { timeZone: "Asia/Yangon" });
    }
    return { content: [{ type: "text", text: result }] };
  }
);

// ===== Resources =====

server.resource(
  "readme",
  "docs://readme",
  async (uri) => ({
    contents: [{
      uri: uri.href,
      text: `# Complete MCP Server

ဒီ server တွင် tools, resources, prompts အားလုံး ပါဝင်ပါသည်။

## Tools
- read_file, write_file, list_directory
- calculate, timestamp

## Resources
- docs://readme, config://app

## Prompts
- code-review, explain-code`,
      mimeType: "text/markdown",
    }],
  })
);

server.resource(
  "app-config",
  "config://app",
  async (uri) => ({
    contents: [{
      uri: uri.href,
      text: JSON.stringify({
        name: "Complete MCP Server",
        version: "1.0.0",
        workspace: WORKSPACE,
      }, null, 2),
      mimeType: "application/json",
    }],
  })
);

// ===== Prompts =====

server.prompt(
  "code-review",
  "Code review",
  { code: z.string(), language: z.string().optional() },
  async ({ code, language }) => ({
    messages: [{
      role: "user",
      content: {
        type: "text",
        text: `Review this ${language || "code"}:\n\`\`\`\n${code}\n\`\`\``,
      },
    }],
  })
);

server.prompt(
  "explain-code",
  "Code ရှင်းပြခြင်း",
  { code: z.string() },
  async ({ code }) => ({
    messages: [{
      role: "user",
      content: {
        type: "text",
        text: `ဒီ code ကို ရှင်းပြပေးပါ:\n\`\`\`\n${code}\n\`\`\``,
      },
    }],
  })
);

// Start
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("🚀 Complete MCP Server စတင်ပြီ!");
}

main().catch(console.error);
