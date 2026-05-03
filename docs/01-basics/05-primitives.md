# Core Primitives - Tools, Resources, Prompts

## 📖 ခြုံငုံ သုံးသပ်ချက်

MCP တွင် **3 primitives** ရှိပါသည်။ ဤတို့သည် server မှ client သို့ capabilities များ expose လုပ်ပေးသော အခြေခံ building blocks များ ဖြစ်ပါသည်။

## 🔧 1. Tools (ကိရိယာများ)

### ဆိုလိုရင်း

Tools သည် **model-controlled** functions များ ဖြစ်သည်။ AI model က ဆုံးဖြတ်ပြီး call လုပ်သည်။

### အသုံးပြုပုံ

```typescript
server.tool(
  "tool-name",
  "Tool ၏ ဖော်ပြချက်",
  {
    // Input schema (Zod ဖြင့် သတ်မှတ်)
    param1: z.string(),
    param2: z.number().optional(),
  },
  async ({ param1, param2 }) => {
    // Tool logic
    return {
      content: [
        { type: "text", text: "Result" }
      ]
    };
  }
);
```

### Tool Types

| Type | ဖော်ပြချက် | ဥပမာ |
|------|----------|------|
| **Action** | တစ်ခုခု လုပ်ဆောင်ခြင်း | ဖိုင်ရေးခြင်း, API call |
| **Query** | အချက်အလက် ရှာဖွေခြင်း | Database query, search |
| **Transform** | ဒေတာ ပြောင်းလဲခြင်း | Format conversion |

### ဥပမာ - အမျိုးမျိုးသော Tools

```typescript
// Query Tool - ရာသီဥတု စစ်ဆေးခြင်း
server.tool(
  "get-weather",
  "မြို့တစ်မြို့၏ လက်ရှိ ရာသီဥတုကို ပြန်ပေးသည်",
  {
    city: z.string().describe("မြို့နာမည်"),
  },
  async ({ city }) => {
    const weather = await fetchWeather(city);
    return {
      content: [{ type: "text", text: JSON.stringify(weather) }],
    };
  }
);

// Action Tool - Email ပို့ခြင်း
server.tool(
  "send-email",
  "Email တစ်စောင် ပို့သည်",
  {
    to: z.string().email(),
    subject: z.string(),
    body: z.string(),
  },
  async ({ to, subject, body }) => {
    await sendEmail(to, subject, body);
    return {
      content: [{ type: "text", text: "Email ပို့ပြီးပါပြီ!" }],
    };
  }
);

// Transform Tool - JSON to CSV
server.tool(
  "json-to-csv",
  "JSON ဒေတာကို CSV format ပြောင်းပေးသည်",
  {
    data: z.string().describe("JSON string"),
  },
  async ({ data }) => {
    const csv = convertToCSV(JSON.parse(data));
    return {
      content: [{ type: "text", text: csv }],
    };
  }
);
```

## 📦 2. Resources (အရင်းအမြစ်များ)

### ဆိုလိုရင်း

Resources သည် **application-controlled** data ဖြစ်သည်။ Application က ဆုံးဖြတ်ပြီး read လုပ်သည်။

### အသုံးပြုပုံ

```typescript
server.resource(
  "resource-name",
  "uri://template",
  async (uri) => ({
    contents: [
      {
        uri: uri.href,
        text: "Resource content",
        mimeType: "text/plain",
      },
    ],
  })
);
```

### Resource Types

| Type | URI Pattern | ဥပမာ |
|------|------------|------|
| **Static** | `resource://name` | Config, constants |
| **Dynamic** | `file:///{path}` | Files, database records |
| **Template** | `db:///{table}/{id}` | Parameterized resources |

### ဥပမာ - အမျိုးမျိုးသော Resources

```typescript
// Static Resource - Config
server.resource(
  "config",
  "config://app",
  async (uri) => ({
    contents: [{
      uri: uri.href,
      text: JSON.stringify({ theme: "dark", lang: "my" }),
      mimeType: "application/json",
    }],
  })
);

// Dynamic Resource - File
server.resource(
  "file",
  new ResourceTemplate("file:///{path}", { list: async () => [] }),
  async (uri, { path }) => {
    const content = await readFile(path);
    return {
      contents: [{
        uri: uri.href,
        text: content,
        mimeType: "text/plain",
      }],
    };
  }
);

// Dynamic Resource - Database
server.resource(
  "user",
  new ResourceTemplate("db:///users/{id}", { list: async () => [] }),
  async (uri, { id }) => {
    const user = await db.getUser(id);
    return {
      contents: [{
        uri: uri.href,
        text: JSON.stringify(user),
        mimeType: "application/json",
      }],
    };
  }
);
```

## 💬 3. Prompts (ပရွတ်ပ်များ)

### ဆိုလိုရင်း

Prompts သည် **user-controlled** templates များ ဖြစ်သည်။ User က select လုပ်ပြီး use လုပ်သည်။

### အသုံးပြုပုံ

```typescript
server.prompt(
  "prompt-name",
  "Prompt ၏ ဖော်ပြချက်",
  {
    // Input parameters
    param: z.string(),
  },
  async ({ param }) => ({
    messages: [
      {
        role: "user",
        content: { type: "text", text: `Template with ${param}` },
      },
    ],
  })
);
```

### ဥပမာ - အမျိုးမျိုးသော Prompts

```typescript
// Code Review Prompt
server.prompt(
  "code-review",
  "Code review prompt ဖန်တီးပေးသည်",
  {
    language: z.string().describe("Programming language"),
    code: z.string().describe("Review လုပ်ရန် code"),
  },
  async ({ language, code }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Please review this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\`\n\nProvide feedback on:\n1. Code quality\n2. Potential bugs\n3. Performance improvements`,
        },
      },
    ],
  })
);

// Translation Prompt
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
          text: `Translate the following from ${from} to ${to}:\n\n"${text}"`,
        },
      },
    ],
  })
);
```

## 🔄 Primitives နှိုင်းယှဉ်ချက်

| Feature | Tools | Resources | Prompts |
|---------|-------|-----------|---------|
| **Controlled by** | Model | Application | User |
| **Use case** | Actions, computation | Data access | Templates |
| **Input** | Parameters | URI | Parameters |
| **Output** | Content blocks | Content blocks | Messages |
| **Side effects** | Yes | No | No |
| **Analogous to** | POST/PUT | GET | Form/template |

## 🎯 ဘယ်အခါ ဘာကို သုံးမလဲ?

### Tools သုံးရန်
- တစ်ခုခု **လုပ်ဆောင်** လိုသောအခါ
- External API call လုပ်လိုသောအခါ
- Side effects ရှိသော operations

### Resources သုံးရန်
- ဒေတာ **ဖတ်** လိုသောအခါ
- Context provide လုပ်လိုသောအခါ
- Read-only data access

### Prompts သုံးရန်
- Complex interactions **template** လုပ်လိုသောအခါ
- Multi-step workflows
- User-facing templates

## 📝 အနှစ်ချုပ်

- **Tools** = Model-controlled actions (API calls, computations)
- **Resources** = Application-controlled data (files, configs)
- **Prompts** = User-controlled templates (code review, translation)
- တစ်ခုချင်းစီသည် ကွဲပြားသော use cases များအတွက် ဖြစ်သည်

## ⏭️ နောက်တစ်ဆင့်

[Tools အသေးစိတ်](../02-intermediate/01-tools-deep-dive.md) တွင် tools ကို ပိုမို အသေးစိတ် လေ့လာပါ။
