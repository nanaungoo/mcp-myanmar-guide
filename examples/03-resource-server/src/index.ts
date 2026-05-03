import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import fs from "fs/promises";
import path from "path";

const server = new McpServer({
  name: "resource-examples",
  version: "1.0.0",
});

const WORKSPACE = process.env.WORKSPACE || ".";

// ===== Resource 1: App Config =====
server.resource(
  "app-config",
  "config://app",
  async (uri) => ({
    contents: [{
      uri: uri.href,
      text: JSON.stringify({
        name: "My App",
        version: "1.0.0",
        theme: "dark",
        language: "myanmar",
        features: {
          darkMode: true,
          notifications: true,
          autoSave: false,
        },
      }, null, 2),
      mimeType: "application/json",
    }],
  })
);

// ===== Resource 2: System Info =====
server.resource(
  "system-info",
  "system://info",
  async (uri) => ({
    contents: [{
      uri: uri.href,
      text: JSON.stringify({
        platform: process.platform,
        arch: process.arch,
        nodeVersion: process.version,
        uptime: process.uptime(),
        memory: {
          total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + " MB",
          used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + " MB",
        },
        cwd: process.cwd(),
      }, null, 2),
      mimeType: "application/json",
    }],
  })
);

// ===== Resource 3: File Resource (Dynamic) =====
server.resource(
  "file-content",
  new ResourceTemplate("file:///{filePath}", {
    list: async () => {
      try {
        const files = await fs.readdir(WORKSPACE);
        return files
          .filter(f => f.endsWith(".txt") || f.endsWith(".md") || f.endsWith(".json"))
          .map(f => ({ filePath: f }));
      } catch {
        return [];
      }
    },
  }),
  async (uri, { filePath }) => {
    try {
      const fullPath = path.resolve(WORKSPACE, filePath as string);
      const content = await fs.readFile(fullPath, "utf-8");
      const ext = path.extname(filePath as string);

      const mimeTypes: Record<string, string> = {
        ".json": "application/json",
        ".txt": "text/plain",
        ".md": "text/markdown",
      };

      return {
        contents: [{
          uri: uri.href,
          text: content,
          mimeType: mimeTypes[ext] || "text/plain",
        }],
      };
    } catch (error) {
      throw new Error(`ဖိုင်ဖတ်၍ မရပါ: ${error}`);
    }
  }
);

// ===== Resource 4: Environment Variables =====
server.resource(
  "env-vars",
  "env://variables",
  async (uri) => {
    // Safe env vars only (no secrets)
    const safeVars: Record<string, string> = {};
    const allowedKeys = ["NODE_ENV", "PATH", "HOME", "SHELL", "LANG", "USER"];

    for (const key of allowedKeys) {
      if (process.env[key]) {
        safeVars[key] = process.env[key]!;
      }
    }

    return {
      contents: [{
        uri: uri.href,
        text: JSON.stringify(safeVars, null, 2),
        mimeType: "application/json",
      }],
    };
  }
);

// Start
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("📦 Resource Examples MCP Server စတင်ပြီ!");
}

main().catch(console.error);
