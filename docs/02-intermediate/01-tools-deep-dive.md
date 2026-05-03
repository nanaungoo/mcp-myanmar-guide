# Tools အသေးစိတ် (Deep Dive)

## 📖 Tools ဆိုတာ ဘာလဲ?

Tools သည် MCP server မှ provide လုပ်သော **callable functions** များ ဖြစ်ပါသည်။ AI model က လိုအပ်သောအခါ call လုပ်ပါသည်။

## 🔧 Tool Definition

### Basic Structure

```typescript
server.tool(
  name,           // string - Tool နာမည် (unique)
  description,    // string - ဘာလုပ်သလဲ ဖော်ပြချက်
  inputSchema,    // Zod schema - Input parameters
  handler         // async function - လုပ်ဆောင်ပုံ
);
```

### Complete Example

```typescript
import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

const server = new McpServer({ name: "demo", version: "1.0.0" });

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
```

## 📋 Input Schema Validation

### Zod Types များ

```typescript
// String
z.string()
z.string().email()
z.string().url()
z.string().uuid()
z.string().min(1).max(100)
z.string().regex(/^[A-Z]/)
z.string().enum(["option1", "option2"])

// Number
z.number()
z.number().int()
z.number().positive()
z.number().min(0).max(100)

// Boolean
z.boolean()

// Array
z.array(z.string())
z.array(z.number()).min(1)

// Object
z.object({
  name: z.string(),
  age: z.number().int().positive(),
})

// Optional
z.string().optional()
z.string().default("default value")

// Union
z.union([z.string(), z.number()])
z.string().or(z.number())
```

### Complex Schema ဥပမာ

```typescript
server.tool(
  "create-user",
  "User အသစ် ဖန်တီးသည်",
  {
    name: z.string().min(1).max(100).describe("အမည်"),
    email: z.string().email().describe("Email လိပ်စာ"),
    age: z.number().int().min(13).max(120).optional().describe("အသက်"),
    role: z.enum(["admin", "user", "moderator"]).default("user").describe("အခန်းကဏ္ဍ"),
    tags: z.array(z.string()).optional().describe("Tags များ"),
    address: z.object({
      street: z.string(),
      city: z.string(),
      country: z.string(),
    }).optional().describe("နေရပ်လိပ်စာ"),
  },
  async ({ name, email, age, role, tags, address }) => {
    // User creation logic
    const user = { name, email, age, role, tags, address };
    await saveUser(user);

    return {
      content: [
        {
          type: "text",
          text: `User "${name}" ဖန်တီးပြီးပါပြီ။ ID: ${user.id}`,
        },
      ],
    };
  }
);
```

## 📤 Output Formats

### Content Types

```typescript
// Text
{ type: "text", text: "Hello World" }

// Image
{
  type: "image",
  data: "base64-encoded-data",
  mimeType: "image/png"
}

// Resource (embedded)
{
  type: "resource",
  resource: {
    uri: "file:///path/to/file",
    text: "file content",
    mimeType: "text/plain"
  }
}
```

### Multi-content Response

```typescript
server.tool(
  "analyze-image",
  "ပုံတစ်ပုံကို analyze လုပ်ပြီး description ပြန်ပေးသည်",
  {
    imageUrl: z.string().url(),
  },
  async ({ imageUrl }) => {
    const analysis = await analyzeImage(imageUrl);

    return {
      content: [
        {
          type: "text",
          text: `Analysis Result:\n${analysis.description}`,
        },
        {
          type: "text",
          text: `Objects Found:\n${analysis.objects.join(", ")}`,
        },
        {
          type: "image",
          data: analysis.annotatedImageBase64,
          mimeType: "image/png",
        },
      ],
    };
  }
);
```

## ⚠️ Error Handling

### Error Response

```typescript
server.tool(
  "risky-operation",
  "အန္တရာယ်ရှိသော operation",
  {
    input: z.string(),
  },
  async ({ input }) => {
    try {
      const result = await doRiskyThing(input);
      return {
        content: [{ type: "text", text: result }],
      };
    } catch (error) {
      // Error ကို gracefully handle လုပ်ခြင်း
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Error: ${error.message}`,
          },
        ],
      };
    }
  }
);
```

### Validation Errors

```typescript
server.tool(
  "validated-tool",
  "Validation ပါသော tool",
  {
    email: z.string().email("Email မှားနေသည်"),
    age: z.number().int().min(0).max(150),
  },
  async ({ email, age }) => {
    // Zod validation ကို MCP SDK က automatic လုပ်ပေးသည်
    // Validation fail ဖြစ်ပါက error ပြန်သည်
    return {
      content: [{ type: "text", text: `Valid: ${email}, ${age}` }],
    };
  }
);
```

## 🔐 Permission-based Tools

```typescript
// Read-only tool
server.tool(
  "read-data",
  "ဒေတာ ဖတ်ခြင်း",
  { query: z.string() },
  async ({ query }) => {
    const data = await db.read(query);
    return {
      content: [{ type: "text", text: JSON.stringify(data) }],
    };
  }
);

// Write tool (confirmation needed)
server.tool(
  "delete-data",
  "ဒေတာ ဖျက်ခြင်း (သတိဖြင့် အသုံးပြုပါ)",
  {
    id: z.string().uuid(),
    confirm: z.literal(true).describe("ဖျက်ရန် အတည်ပြုပါ"),
  },
  async ({ id, confirm }) => {
    if (!confirm) {
      return {
        isError: true,
        content: [{ type: "text", text: "ဖျက်ရန် confirm=true ထားပါ" }],
      };
    }
    await db.delete(id);
    return {
      content: [{ type: "text", text: `ID ${id} ဖျက်ပြီးပါပြီ` }],
    };
  }
);
```

## 📊 Tool Listing

Client က tools list ကို request လုပ်နိုင်သည်:

```
Request:
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list"
}

Response:
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "tools": [
      {
        "name": "calculate-bmi",
        "description": "BMI တွက်ချက်ပေးသည်",
        "inputSchema": {
          "type": "object",
          "properties": {
            "weightKg": { "type": "number" },
            "heightM": { "type": "number" }
          },
          "required": ["weightKg", "heightM"]
        }
      }
    ]
  }
}
```

## 📝 အနှစ်ချုပ်

- Tools သည် **model-controlled callable functions** ဖြစ်သည်
- **Zod schema** ဖြင့် input validation လုပ်သည်
- **Content types**: text, image, resource
- **Error handling** ကို `isError: true` ဖြင့် ပြုလုပ်သည်
- Tools list ကို `tools/list` method ဖြင့် ရယူနိုင်သည်

## ⏭️ နောက်တစ်ဆင့်

[Resources အသေးစိတ်](02-resources-deep-dive.md) တွင် resources ကို လေ့လာပါ။
