import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "tool-examples",
  version: "1.0.0",
});

// ===== Tool 1: BMI Calculator =====
server.tool(
  "calculate-bmi",
  "ကိုယ်အလေးချိန်နှင့် အရပ်အမြင့်မှ BMI တွက်ချက်ပေးသည်",
  {
    weightKg: z.number().positive().describe("ကိုယ်အလေးချိန် (ကီလိုဂရမ်)"),
    heightM: z.number().positive().describe("အရပ်အမြင့် (မီတာ)"),
  },
  async ({ weightKg, heightM }) => {
    const bmi = weightKg / (heightM * heightM);
    let category: string;

    if (bmi < 18.5) category = "ပိန်သည် (Underweight)";
    else if (bmi < 25) category = "ပုံမှန် (Normal)";
    else if (bmi < 30) category = "ဝသည် (Overweight)";
    else category = "အဝလွန်သည် (Obese)";

    return {
      content: [
        {
          type: "text",
          text: `BMI: ${bmi.toFixed(1)}\nအမျိုးအစား: ${category}`,
        },
      ],
    };
  }
);

// ===== Tool 2: Temperature Converter =====
server.tool(
  "convert-temperature",
  "အပူချိန် ပြောင်းလဲခြင်း (Celsius/Fahrenheit/Kelvin)",
  {
    value: z.number().describe("အပူချိန် တန်ဖိုး"),
    from: z.enum(["celsius", "fahrenheit", "kelvin"]).describe("မူရင်း unit"),
    to: z.enum(["celsius", "fahrenheit", "kelvin"]).describe("ပြောင်းရန် unit"),
  },
  async ({ value, from, to }) => {
    // Convert to Celsius first
    let celsius: number;
    switch (from) {
      case "celsius": celsius = value; break;
      case "fahrenheit": celsius = (value - 32) * 5 / 9; break;
      case "kelvin": celsius = value - 273.15; break;
    }

    // Convert from Celsius to target
    let result: number;
    switch (to) {
      case "celsius": result = celsius; break;
      case "fahrenheit": result = celsius * 9 / 5 + 32; break;
      case "kelvin": result = celsius + 273.15; break;
    }

    return {
      content: [{
        type: "text",
        text: `${value}° ${from} = ${result.toFixed(2)}° ${to}`,
      }],
    };
  }
);

// ===== Tool 3: Text Analyzer =====
server.tool(
  "analyze-text",
  "Text ကို analyze လုပ်ပြီး statistics ပြန်ပေးသည်",
  {
    text: z.string().min(1).describe("Analyse လုပ်ရန် text"),
  },
  async ({ text }) => {
    const words = text.split(/\s+/).filter(w => w.length > 0);
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, "").length;

    // Word frequency
    const freq: Record<string, number> = {};
    words.forEach(w => {
      const lower = w.toLowerCase();
      freq[lower] = (freq[lower] || 0) + 1;
    });
    const topWords = Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word, count]) => `${word}: ${count}`)
      .join("\n");

    return {
      content: [{
        type: "text",
        text: [
          `📊 Text Analysis Results:`,
          `─────────────────────`,
          `စာလုံးရေ: ${words.length}`,
          `ဝါကျအရေအတွက်: ${sentences.length}`,
          `Character (with spaces): ${chars}`,
          `Character (no spaces): ${charsNoSpaces}`,
          `─────────────────────`,
          `အများဆုံးသုံးသော စာလုံးများ:`,
          topWords,
        ].join("\n"),
      }],
    };
  }
);

// ===== Tool 4: UUID Generator =====
server.tool(
  "generate-uuid",
  "UUID v4 တစ်ခု ဖန်တီးပေးသည်",
  {
    count: z.number().int().min(1).max(10).default(1).describe("ဖန်တီးရန် UUID အရေအတွက်"),
  },
  async ({ count }) => {
    const { randomUUID } = await import("crypto");
    const uuids = Array.from({ length: count }, () => randomUUID());

    return {
      content: [{
        type: "text",
        text: uuids.join("\n"),
      }],
    };
  }
);

// Start
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("🔧 Tool Examples MCP Server စတင်ပြီ!");
}

main().catch(console.error);
