import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "prompt-examples",
  version: "1.0.0",
});

// ===== Prompt 1: Code Review =====
server.prompt(
  "code-review",
  "Code review prompt ဖန်တီးပေးသည်",
  {
    language: z.string().describe("Programming language"),
    code: z.string().describe("Review လုပ်ရန် code"),
    focus: z.enum(["general", "security", "performance", "style"]).optional(),
  },
  async ({ language, code, focus }) => {
    const focusText = focus && focus !== "general"
      ? `\n\nအထူးသဖြင့် ${focus} ပိုင်းကို အာရုံစိုက်ပါ`
      : "";

    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `ဒီ ${language} code ကို review လုပ်ပေးပါ:\n\n\`\`\`${language}\n${code}\n\`\`\`${focusText}\n\nပေးရမည့် feedback:\n1. Code quality\n2. Potential bugs\n3. Improvement suggestions`,
          },
        },
      ],
    };
  }
);

// ===== Prompt 2: Translate =====
server.prompt(
  "translate",
  "ဘာသာပြန် prompt ဖန်တီးပေးသည်",
  {
    text: z.string().describe("ပြန်ရန် text"),
    from: z.string().describe("မူရင်း ဘာသာစကား"),
    to: z.string().describe("ပြန်ရန် ဘာသာစကား"),
  },
  async ({ text, from, to }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `ဒီ text ကို ${from} မှ ${to} သို့ ပြန်ပေးပါ:\n\n"${text}"\n\nမှတ်ချက်: သဘာဝကျပြီး ကြည့်ကောင်းအောင် ပြန်ပါ။`,
        },
      },
    ],
  })
);

// ===== Prompt 3: Explain Code =====
server.prompt(
  "explain-code",
  "Code ကို ရှင်းပြပေးသော prompt",
  {
    code: z.string().describe("ရှင်းလင်းရန် code"),
    level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  },
  async ({ code, level }) => {
    const levelText = level || "beginner";
    const levelDesc: Record<string, string> = {
      beginner: "အခြေခံ သင်ခန်းစာ ယူသူများအတွက် ရိုးရှင်းစွာ",
      intermediate: "အလယ်အလတ် အဆင့် developer များအတွက်",
      advanced: "အဆင့်မြင့် developer များအတွက် အသေးစိတ်",
    };

    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `ဒီ code ကို ${levelDesc[levelText]} ရှင်းပြပေးပါ:\n\n\`\`\`\n${code}\n\`\`\`\n\nပါဝင်ရမည့် အချက်များ:\n1. ဘာလုပ်သလဲ\n2. ဘယ်လို အလုပ်လုပ်သလဲ\n3. ဘာကြောင့် ဒီလို ရေးထားသလဲ`,
          },
        },
      ],
    };
  }
);

// ===== Prompt 4: Generate Tests =====
server.prompt(
  "generate-tests",
  "Test cases ဖန်တီးပေးသည်",
  {
    functionCode: z.string().describe("Function code"),
    framework: z.enum(["jest", "pytest", "vitest"]).optional(),
  },
  async ({ functionCode, framework }) => {
    const fw = framework || "jest";

    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `ဒီ function အတွက် ${fw} test cases ရေးပေးပါ:\n\n\`\`\`\n${functionCode}\n\`\`\`\n\nပါဝင်ရမည့် test types:\n1. Normal cases (ပုံမှန် အသုံးပြုပုံ)\n2. Edge cases (အစွန်းရောက် အခြေအနေ)\n3. Error cases (error ဖြစ်နိုင်သော အခြေအနေ)`,
          },
        },
      ],
    };
  }
);

// Start
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("💬 Prompt Examples MCP Server စတင်ပြီ!");
}

main().catch(console.error);
