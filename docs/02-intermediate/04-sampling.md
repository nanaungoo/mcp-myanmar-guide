# Sampling

## 📖 Sampling ဆိုတာ ဘာလဲ?

Sampling သည် **server-initiated LLM requests** mechanism ဖြစ်ပါသည်။ Server က LLM ကို မေးခွန်းများ မေးနိုင်ပါသည်။

## 🔄 ပုံမှန် Flow vs Sampling Flow

### ပုံမှန် Flow (Without Sampling)
```
User → Client → Server → Tool → Result → Client → LLM → Response
```

### Sampling Flow (With Sampling)
```
User → Client → Server → LLM Request → Client → LLM → Result → Server → Tool → Result
```

## 🎯 ဘယ်အခါ Sampling သုံးမလဲ?

| Use Case | ဖော်ပြချက် |
|----------|----------|
| **Agentic workflows** | Server က multi-step reasoning လုပ်လိုသောအခါ |
| **Content generation** | Server က text generate လုပ်လိုသောအခါ |
| **Decision making** | Server က LLM ၏ ဆုံးဖြတ်ချက် လိုအပ်သောအခါ |

## 💻 Implementation

### Server Side

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

const server = new McpServer({
  name: "sampling-server",
  version: "1.0.0",
});

// Sampling request ပါသော tool
server.tool(
  "summarize-and-translate",
  "Text ကို summarize ပြီး ဘာသာပြန်ပေးသည်",
  {
    text: z.string(),
    targetLanguage: z.string(),
  },
  async ({ text, targetLanguage }) => {
    // Step 1: LLM ကို summarize ခိုင်းခြင်း
    const summary = await server.server.createMessage({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Summarize this in 2-3 sentences:\n\n${text}`,
          },
        },
      ],
      maxTokens: 200,
    });

    // Step 2: Summary ကို ဘာသာပြန်ခြင်း
    const translation = await server.server.createMessage({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Translate to ${targetLanguage}:\n\n${summary.content.text}`,
          },
        },
      ],
      maxTokens: 300,
    });

    return {
      content: [
        {
          type: "text",
          text: `Summary:\n${summary.content.text}\n\nTranslation (${targetLanguage}):\n${translation.content.text}`,
        },
      ],
    };
  }
);
```

### Client Side (Sampling Handler)

```typescript
import { Client } from "@modelcontextprotocol/sdk/client/index.js";

const client = new Client(
  { name: "my-client", version: "1.0.0" },
  {
    capabilities: {
      sampling: {
        // Sampling request handler
        createMessage: async (request) => {
          // LLM call လုပ်ခြင်း
          const response = await callLLM(request.messages, {
            maxTokens: request.maxTokens,
          });

          return {
            model: response.model,
            role: "assistant",
            content: {
              type: "text",
              text: response.text,
            },
          };
        },
      },
    },
  }
);
```

## 📊 Sampling Request/Response

### Request Format

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "sampling/createMessage",
  "params": {
    "messages": [
      {
        "role": "user",
        "content": {
          "type": "text",
          "text": "What is the capital of Myanmar?"
        }
      }
    ],
    "maxTokens": 100,
    "temperature": 0.7
  }
}
```

### Response Format

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "model": "claude-3-sonnet",
    "role": "assistant",
    "content": {
      "type": "text",
      "text": "The capital of Myanmar is Naypyidaw."
    }
  }
}
```

## ⚠️ Security Considerations

1. **User Approval** - Client က sampling requests approve လုပ်ရမည်
2. **Rate Limiting** - Sampling requests ကို limit လုပ်ရမည်
3. **Content Filtering** - Sensitive data မပါဝင်စေရ

## 📝 အနှစ်ချုပ်

- Sampling သည် **server → LLM** requests ဖြစ်သည်
- **Agentic workflows** အတွက် အသုံးဝင်သည်
- **createMessage** method ဖြင့် LLM ကို call လုပ်သည်
- **Security** အတွက် user approval လိုအပ်သည်

## ⏭️ နောက်တစ်ဆင့်

[Transport Mechanisms](05-transports.md) တွင် communication methods များကို လေ့လာပါ။
