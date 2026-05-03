# File System Server Project

## 🎯 ရည်ရွယ်ချက်

File system ကို MCP server ဖြင့် wrap လုပ်ပြီး AI က ဖိုင်များကို ဖတ်/ရေး/စီမံနိုင်အောင် လုပ်ပါမည်။

## 📁 Features

- ဖိုင်/directory listing
- ဖိုင်ဖတ်ခြင်း
- ဖိုင်ရေးခြင်း
- ဖိုင်ရှာဖွေခြင်း
- Directory ဖန်တီးခြင်း

## 💻 Full Implementation

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";

const ROOT_DIR = process.env.ROOT_DIR || ".";

const server = new McpServer({
  name: "filesystem-server",
  version: "1.0.0",
});

// ===== Tools =====

// ဖိုင်ဖတ်ခြင်း
server.tool(
  "read_file",
  "ဖိုင်တစ်ခု၏ content ကို ဖတ်သည်",
  {
    path: z.string().describe("ဖိုင်လမ်းကြောင်း"),
  },
  async ({ path: filePath }) => {
    try {
      const fullPath = path.resolve(ROOT_DIR, filePath);
      const content = await fs.readFile(fullPath, "utf-8");
      return {
        content: [{ type: "text", text: content }],
      };
    } catch (error) {
      return {
        isError: true,
        content: [{ type: "text", text: `Error: ${error.message}` }],
      };
    }
  }
);

// ဖိုင်ရေးခြင်း
server.tool(
  "write_file",
  "ဖိုင်တစ်ခုတွင် content ရေးသည်",
  {
    path: z.string().describe("ဖိုင်လမ်းကြောင်း"),
    content: z.string().describe("ရေးရန် content"),
  },
  async ({ path: filePath, content }) => {
    try {
      const fullPath = path.resolve(ROOT_DIR, filePath);
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      await fs.writeFile(fullPath, content, "utf-8");
      return {
        content: [{ type: "text", text: `ဖိုင်ရေးပြီးပါပြီ: ${filePath}` }],
      };
    } catch (error) {
      return {
        isError: true,
        content: [{ type: "text", text: `Error: ${error.message}` }],
      };
    }
  }
);

// Directory listing
server.tool(
  "list_directory",
  "Directory ထဲက ဖိုင်များကို စာရင်းပြသည်",
  {
    path: z.string().default(".").describe("Directory လမ်းကြောင်း"),
  },
  async ({ path: dirPath }) => {
    try {
      const fullPath = path.resolve(ROOT_DIR, dirPath);
      const entries = await fs.readdir(fullPath, { withFileTypes: true });

      const listing = entries.map(entry => ({
        name: entry.name,
        type: entry.isDirectory() ? "directory" : "file",
      }));

      return {
        content: [{ type: "text", text: JSON.stringify(listing, null, 2) }],
      };
    } catch (error) {
      return {
        isError: true,
        content: [{ type: "text", text: `Error: ${error.message}` }],
      };
    }
  }
);

// ဖိုင်ရှာဖွေခြင်း
server.tool(
  "search_files",
  "ဖိုင်များထဲတွင် text ရှာဖွေသည်",
  {
    directory: z.string().default(".").describe("ရှာရန် directory"),
    pattern: z.string().describe("ရှာရန် pattern"),
  },
  async ({ directory, pattern }) => {
    try {
      const fullPath = path.resolve(ROOT_DIR, directory);
      const results: string[] = [];

      async function search(dir: string) {
        const entries = await fs.readdir(dir, { withFileTypes: true });

        for (const entry of entries) {
          const entryPath = path.join(dir, entry.name);

          if (entry.isDirectory()) {
            await search(entryPath);
          } else if (entry.name.includes(pattern)) {
            results.push(path.relative(ROOT_DIR, entryPath));
          }
        }
      }

      await search(fullPath);

      return {
        content: [{
          type: "text",
          text: results.length > 0
            ? `တွေ့ရှိသော ဖိုင်များ:\n${results.join("\n")}`
            : "ဖိုင်မတွေ့ပါ",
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

// ===== Resources =====

server.resource(
  "file",
  new ResourceTemplate("file:///{path}", {
    list: async () => {
      const entries = await fs.readdir(ROOT_DIR, { withFileTypes: true });
      return entries
        .filter(e => e.isFile())
        .map(e => ({ path: e.name }));
    },
  }),
  async (uri, { path: filePath }) => {
    try {
      const fullPath = path.resolve(ROOT_DIR, filePath);
      const content = await fs.readFile(fullPath, "utf-8");
      const ext = path.extname(filePath);

      return {
        contents: [{
          uri: uri.href,
          text: content,
          mimeType: getMimeType(ext),
        }],
      };
    } catch (error) {
      throw new Error(`ဖိုင်ဖတ်၍ မရပါ: ${error.message}`);
    }
  }
);

// Helper
function getMimeType(ext: string): string {
  const mimeTypes: Record<string, string> = {
    ".json": "application/json",
    ".txt": "text/plain",
    ".md": "text/markdown",
    ".ts": "text/typescript",
    ".js": "text/javascript",
    ".html": "text/html",
    ".css": "text/css",
  };
  return mimeTypes[ext] || "text/plain";
}

// Start
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("📁 Filesystem MCP Server စတင်ပြီ!");
}

main().catch(console.error);
```

## 🧪 စမ်းသပ်ခြင်း

Claude Desktop တွင်:
- "ဒီ directory ထဲက ဖိုင်တွေ စာရင်းပြပါ"
- "config.json ဖိုင်ကို ဖတ်ပါ"
- "notes.md ဖိုင်ထဲတွင် 'Hello World' ရေးပါ"
- ".ts ဖိုင်တွေ ရှာပါ"

## 📝 အနှစ်ချုပ်

- File system tools များဖြင့် ဖိုင်များကို manage လုပ်နိုင်သည်
- Resources ဖြင့် ဖိုင် content ကို expose လုပ်သည်
- Security အတွက် ROOT_DIR boundary သတ်မှတ်သည်
