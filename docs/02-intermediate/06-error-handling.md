# Error Handling နှင့် Logging

## 📖 Error Handling

MCP တွင် errors များကို handle လုပ်ပုံကို လေ့လာပါမည်။

## ⚠️ Error Codes

MCP သည် **JSON-RPC error codes** များကို အသုံးပြုပါသည်။

| Code | Name | ဖော်ပြချက် |
|------|------|----------|
| -32700 | Parse error | JSON parse မှားခြင်း |
| -32600 | Invalid Request | Request format မှားခြင်း |
| -32601 | Method not found | Method မတွေ့ခြင်း |
| -32602 | Invalid params | Parameters မှားခြင်း |
| -32603 | Internal error | Server error |

## 🔧 Server-side Error Handling

### Tool Error Handling

```typescript
server.tool(
  "read-file",
  "ဖိုင်ဖတ်ခြင်း",
  { path: z.string() },
  async ({ path }) => {
    try {
      const content = await fs.readFile(path, "utf-8");
      return {
        content: [{ type: "text", text: content }],
      };
    } catch (error) {
      // Error case 1: File not found
      if (error.code === "ENOENT") {
        return {
          isError: true,
          content: [{
            type: "text",
            text: `ဖိုင်မတွေ့ပါ: ${path}`,
          }],
        };
      }

      // Error case 2: Permission denied
      if (error.code === "EACCES") {
        return {
          isError: true,
          content: [{
            type: "text",
            text: `ဖိုင်ဖတ်ခွင့် မရှိပါ: ${path}`,
          }],
        };
      }

      // Error case 3: Unknown error
      return {
        isError: true,
        content: [{
          type: "text",
          text: `Error: ${error.message}`,
        }],
      };
    }
  }
);
```

### Custom Error Classes

```typescript
class MCPError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "MCPError";
  }
}

class NotFoundError extends MCPError {
  constructor(resource: string) {
    super(`${resource} not found`, "NOT_FOUND", 404);
  }
}

class ValidationError extends MCPError {
  constructor(message: string) {
    super(message, "VALIDATION_ERROR", 400);
  }
}

// Usage
server.tool(
  "get-user",
  "User ရှာခြင်း",
  { id: z.string() },
  async ({ id }) => {
    try {
      const user = await db.getUser(id);
      if (!user) {
        throw new NotFoundError(`User ${id}`);
      }
      return {
        content: [{ type: "text", text: JSON.stringify(user) }],
      };
    } catch (error) {
      if (error instanceof MCPError) {
        return {
          isError: true,
          content: [{
            type: "text",
            text: `[${error.code}] ${error.message}`,
          }],
        };
      }
      throw error; // Unknown errors re-throw
    }
  }
);
```

## 📊 Logging

### Built-in Logging

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

const server = new McpServer({
  name: "my-server",
  version: "1.0.0",
});

// Logging notification ပို့ခြင်း
server.tool(
  "process-data",
  "ဒေတာ process လုပ်ခြင်း",
  { data: z.string() },
  async ({ data }) => {
    // Info log
    server.server.notification({
      method: "notifications/message",
      params: {
        level: "info",
        logger: "data-processor",
        message: `Processing ${data.length} characters...`,
      },
    });

    try {
      const result = await processData(data);

      // Success log
      server.server.notification({
        method: "notifications/message",
        params: {
          level: "info",
          logger: "data-processor",
          message: "Processing complete",
        },
      });

      return {
        content: [{ type: "text", text: result }],
      };
    } catch (error) {
      // Error log
      server.server.notification({
        method: "notifications/message",
        params: {
          level: "error",
          logger: "data-processor",
          message: `Error: ${error.message}`,
        },
      });

      return {
        isError: true,
        content: [{ type: "text", text: error.message }],
      };
    }
  }
);
```

### Log Levels

| Level | အသုံးပြုပုံ |
|-------|------------|
| **debug** | Development debugging |
| **info** | General information |
| **warning** | Potential issues |
| **error** | Errors that need attention |

## 📝 Best Practices

### 1. Error Messages ကို ရှင်းလင်းစွာ ပြန်ပါ

```typescript
// ❌ Bad
return { isError: true, content: [{ type: "text", text: "Error" }] };

// ✅ Good
return {
  isError: true,
  content: [{
    type: "text",
    text: `ဖိုင်မတွေ့ပါ: "${path}"။ ဖိုင်လမ်းကြောင်းကို စစ်ဆေးပါ။`,
  }],
};
```

### 2. Error Codes သုံးပါ

```typescript
// Error codes ဖြင့် categorize လုပ်ခြင်း
const ERROR_CODES = {
  FILE_NOT_FOUND: "FILE_NOT_FOUND",
  PERMISSION_DENIED: "PERMISSION_DENIED",
  INVALID_INPUT: "INVALID_INPUT",
} as const;
```

### 3. Graceful Degradation

```typescript
server.tool(
  "fetch-data",
  "API မှ ဒေတာယူခြင်း",
  { url: z.string().url() },
  async ({ url }) => {
    try {
      const data = await fetchWithTimeout(url, 5000);
      return {
        content: [{ type: "text", text: JSON.stringify(data) }],
      };
    } catch (error) {
      // Timeout fallback
      if (error.name === "TimeoutError") {
        return {
          isError: true,
          content: [{
            type: "text",
            text: "API response timeout - နောက်မှ ထပ်ကြိုးစားပါ",
          }],
        };
      }
      throw error;
    }
  }
);
```

## 📝 အနှစ်ချုပ်

- **JSON-RPC error codes** ကို အသုံးပြုသည်
- **isError: true** ဖြင့် tool errors ပြသည်
- **Logging notifications** ဖြင့် server logs ပို့သည်
- **Graceful degradation** pattern ကို လိုက်နာပါ

## ⏭️ နောက်တစ်ဆင့်

[Authentication နှင့် Security](../03-advanced/01-auth-security.md) တွင် security ကို လေ့လာပါ။
