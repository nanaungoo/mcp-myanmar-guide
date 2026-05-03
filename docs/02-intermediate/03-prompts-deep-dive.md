# Prompts အသေးစိတ် (Deep Dive)

## 📖 Prompts ဆိုတာ ဘာလဲ?

Prompts သည် **reusable prompt templates** များ ဖြစ်ပါသည်။ User က select လုပ်ပြီး AI နှင့် interact လုပ်ရာတွင် အသုံးပြုပါသည်။

## 🎯 Prompt Definition

### Basic Structure

```typescript
server.prompt(
  name,           // string - Prompt နာမည်
  description,    // string - ဖော်ပြချက်
  inputSchema,    // Zod schema (optional)
  handler         // async function - messages ပြန်ပေးသည်
);
```

### Complete Example

```typescript
server.prompt(
  "code-review",
  "Code ကို review လုပ်ပေးသော prompt",
  {
    language: z.string().describe("Programming language"),
    code: z.string().describe("Review လုပ်ရန် code"),
    focus: z.enum(["security", "performance", "style"]).optional(),
  },
  async ({ language, code, focus }) => {
    const focusText = focus
      ? `\n\nအထူးသဖြင့် ${focus} ပိုင်းကို အာရုံစိုက်ပါ`
      : "";

    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `ဒီ ${language} code ကို review လုပ်ပေးပါ:\n\n\`\`\`${language}\n${code}\n\`\`\`${focusText}`,
          },
        },
      ],
    };
  }
);
```

## 💬 Message Roles

| Role | ဖော်ပြချက် | အသုံးပြုပုံ |
|------|----------|------------|
| **user** | User message | User input, questions |
| **assistant** | AI response | Previous context, examples |

## 📝 Multi-step Prompts

```typescript
server.prompt(
  "debug-error",
  "Error debugging workflow",
  {
    errorMessage: z.string(),
    codeContext: z.string(),
  },
  async ({ errorMessage, codeContext }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Error:\n${errorMessage}\n\nCode:\n${codeContext}`,
        },
      },
      {
        role: "assistant",
        content: {
          type: "text",
          text: "ဒီ error ကို စစ်ဆေးပေးပါမည်။ ပထမ အဆင့်အနေဖြင့် error message ကို ခွဲခြမ်းပါမည်။",
        },
      },
      {
        role: "user",
        content: {
          type: "text",
          text: "ကျေးဇူးပါ။ Root cause ကို ရှာပေးပါ။",
        },
      },
    ],
  })
);
```

## 🔗 Resource References in Prompts

```typescript
server.prompt(
  "summarize-file",
  "ဖိုင်တစ်ခုကို summarize လုပ်ပေးသည်",
  {
    fileUri: z.string().describe("ဖိုင် URI"),
  },
  async ({ fileUri }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "resource",
          resource: {
            uri: fileUri,
            text: "", // Client က fill လုပ်ပေးမည်
          },
        },
      },
      {
        role: "user",
        content: {
          type: "text",
          text: "ဒီဖိုင်ကို အနှစ်ချုပ် ရေးပေးပါ။",
        },
      },
    ],
  })
);
```

## 🎨 Dynamic Prompts

```typescript
server.prompt(
  "generate-test",
  "Test cases ဖန်တီးပေးသည်",
  {
    functionCode: z.string(),
    framework: z.enum(["jest", "mocha", "pytest", "junit"]).optional(),
  },
  async ({ functionCode, framework }) => {
    const fw = framework || "jest";
    const lang = fw === "pytest" ? "python" : "typescript";

    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `ဒီ function အတွက် ${fw} test cases ရေးပေးပါ:\n\n\`\`\`${lang}\n${functionCode}\n\`\`\`\n\nTest cases များ ပါဝင်ရမည်:\n1. Normal cases\n2. Edge cases\n3. Error cases`,
          },
        },
      ],
    };
  }
);
```

## 📋 Prompt Listing

```
Request:
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "prompts/list"
}

Response:
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "prompts": [
      {
        "name": "code-review",
        "description": "Code review လုပ်ပေးသော prompt",
        "arguments": [
          {
            "name": "language",
            "description": "Programming language",
            "required": true
          },
          {
            "name": "code",
            "description": "Review လုပ်ရန် code",
            "required": true
          }
        ]
      }
    ]
  }
}
```

## 🔄 Prompt Getting

```
Request:
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "prompts/get",
  "params": {
    "name": "code-review",
    "arguments": {
      "language": "typescript",
      "code": "function add(a, b) { return a + b; }"
    }
  }
}

Response:
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "description": "Code review လုပ်ပေးသော prompt",
    "messages": [
      {
        "role": "user",
        "content": {
          "type": "text",
          "text": "ဒီ typescript code ကို review လုပ်ပေးပါ:\n\n```typescript\nfunction add(a, b) { return a + b; }\n```"
        }
      }
    ]
  }
}
```

## 📝 အနှစ်ချုပ်

- Prompts သည် **user-controlled templates** ဖြစ်သည်
- **messages array** ပြန်ပေးသည်
- **Resource references** ထည့်နိုင်သည်
- **Dynamic content** ဖြင့် flexible templates ဖန်တီးနိုင်သည်

## ⏭️ နောက်တစ်ဆင့်

[Sampling](04-sampling.md) တွင် server-initiated LLM requests ကို လေ့လာပါ။
