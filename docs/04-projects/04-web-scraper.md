# Web Scraping Server Project

## 🎯 ရည်ရွယ်ချက်

Web content extraction ကို MCP server ဖြင့် provide လုပ်ပြီး AI က webpage များမှ အချက်အလက်များ ထုတ်ယူနိုင်အောင် လုပ်ပါမည်။

## 💻 Implementation

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import * as cheerio from "cheerio";

const server = new McpServer({
  name: "web-scraper",
  version: "1.0.0",
});

// Page content extraction
server.tool(
  "fetch-page",
  "Webpage ၏ text content ကို ထုတ်ယူသည်",
  {
    url: z.string().url().describe("Webpage URL"),
    selector: z.string().optional().describe("CSS selector (optional)"),
  },
  async ({ url, selector }) => {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "MCP-WebScraper/1.0",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const html = await response.text();
      const $ = cheerio.load(html);

      // Remove scripts and styles
      $("script, style, nav, footer, header").remove();

      let content: string;
      if (selector) {
        content = $(selector).text().trim();
      } else {
        content = $("body").text().trim();
      }

      // Clean up whitespace
      content = content.replace(/\s+/g, " ").substring(0, 10000);

      return {
        content: [{
          type: "text",
          text: content || "Content မတွေ့ပါ",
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

// Extract links
server.tool(
  "extract-links",
  "Webpage ထဲက links များကို ထုတ်ယူသည်",
  {
    url: z.string().url().describe("Webpage URL"),
    filter: z.string().optional().describe("URL filter pattern"),
  },
  async ({ url, filter }) => {
    try {
      const response = await fetch(url);
      const html = await response.text();
      const $ = cheerio.load(html);

      const links: { text: string; href: string }[] = [];

      $("a[href]").each((_, el) => {
        const href = $(el).attr("href") || "";
        const text = $(el).text().trim();

        if (filter && !href.includes(filter)) return;

        if (href.startsWith("http")) {
          links.push({ text: text || href, href });
        }
      });

      return {
        content: [{
          type: "text",
          text: JSON.stringify(links.slice(0, 50), null, 2),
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

// Extract metadata
server.tool(
  "extract-metadata",
  "Webpage ၏ metadata ကို ထုတ်ယူသည်",
  {
    url: z.string().url().describe("Webpage URL"),
  },
  async ({ url }) => {
    try {
      const response = await fetch(url);
      const html = await response.text();
      const $ = cheerio.load(html);

      const metadata = {
        title: $("title").text().trim(),
        description: $('meta[name="description"]').attr("content") || "",
        ogTitle: $('meta[property="og:title"]').attr("content") || "",
        ogDescription: $('meta[property="og:description"]').attr("content") || "",
        ogImage: $('meta[property="og:image"]').attr("content") || "",
        canonical: $('link[rel="canonical"]').attr("href") || "",
      };

      return {
        content: [{
          type: "text",
          text: JSON.stringify(metadata, null, 2),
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

// Start
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("🕷️ Web Scraper MCP Server စတင်ပြီ!");
}

main().catch(console.error);
```

## 📦 Dependencies

```json
{
  "dependencies": {
    "@modelcontextprotocol/sdk": "latest",
    "cheerio": "^1.0.0",
    "zod": "^3.22.0"
  }
}
```

## 🧪 စမ်းသပ်ခြင်း

- "https://example.com ကနေ text content ထုတ်ပေးပါ"
- "ဒီ webpage ထဲက links တွေ ထုတ်ပေးပါ"
- "https://example.com ၏ metadata ပြပါ"

## 📝 အနှစ်ချုပ်

- **Text extraction** ဖြင့် webpage content ထုတ်ယူသည်
- **CSS selectors** ဖြင့် specific elements ရွေးနိုင်သည်
- **Link extraction** ဖြင့် URLs စုဆောင်းနိုင်သည်
- **Metadata extraction** ဖြင့် OG tags, title, description ယူနိုင်သည်
