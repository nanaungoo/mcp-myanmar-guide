"""
MCP Python Server Example - မြန်မာဘာသာ

ဒီ example သည် Python MCP server ရေးပုံကို ပြသပေးပါသည်။

Install:
    pip install mcp

Run:
    python server.py
"""
from mcp.server.fastmcp import FastMCP

# Server ဖန်တီးခြင်း
mcp = FastMCP("myanmar-mcp-server")


# ===== Tools =====

@mcp.tool()
def hello(name: str) -> str:
    """နာမည်ဖြင့် hello message ပြန်ပေးသည်"""
    return f"မင်္ဂလာပါ {name}! MCP Server မှ ကြိုဆိုပါသည်။ 🎉"


@mcp.tool()
def add(a: float, b: float) -> str:
    """ကိန်းဂဏန်း နှစ်ခုကို ပေါင်းပေးသည်"""
    result = a + b
    return f"{a} + {b} = {result}"


@mcp.tool()
def calculate_bmi(weight_kg: float, height_m: float) -> str:
    """ကိုယ်အလေးချိန်နှင့် အရပ်အမြင့်မှ BMI တွက်ချက်ပေးသည်"""
    bmi = weight_kg / (height_m ** 2)

    if bmi < 18.5:
        category = "ပိန်သည် (Underweight)"
    elif bmi < 25:
        category = "ပုံမှန် (Normal)"
    elif bmi < 30:
        category = "ဝသည် (Overweight)"
    else:
        category = "အဝလွန်သည် (Obese)"

    return f"BMI: {bmi:.1f}\nအမျိုးအစား: {category}"


@mcp.tool()
def analyze_text(text: str) -> str:
    """Text ကို analyze လုပ်ပြီး statistics ပြန်ပေးသည်"""
    words = text.split()
    sentences = [s for s in text.split(".") if s.strip()]
    chars = len(text)
    chars_no_spaces = len(text.replace(" ", ""))

    # Word frequency
    freq: dict[str, int] = {}
    for word in words:
        lower = word.lower()
        freq[lower] = freq.get(lower, 0) + 1

    top_words = sorted(freq.items(), key=lambda x: x[1], reverse=True)[:5]
    top_words_str = "\n".join(f"  {word}: {count}" for word, count in top_words)

    return f"""📊 Text Analysis Results:
─────────────────────
စာလုံးရေ: {len(words)}
ဝါကျအရေအတွက်: {len(sentences)}
Character (with spaces): {chars}
Character (no spaces): {chars_no_spaces}
─────────────────────
အများဆုံးသုံးသော စာလုံးများ:
{top_words_str}"""


# ===== Resources =====

@mcp.resource("config://app")
def get_config() -> str:
    """App configuration"""
    import json
    return json.dumps({
        "name": "Myanmar MCP Server",
        "version": "1.0.0",
        "language": "myanmar",
        "tools": ["hello", "add", "calculate_bmi", "analyze_text"],
    }, indent=2, ensure_ascii=False)


@mcp.resource("info://server")
def get_server_info() -> str:
    """Server information"""
    import json
    import platform
    return json.dumps({
        "name": "myanmar-mcp-server",
        "version": "1.0.0",
        "python": platform.python_version(),
        "platform": platform.platform(),
    }, indent=2)


# ===== Prompts =====

@mcp.prompt()
def code_review(code: str, language: str = "python") -> str:
    """Code review prompt ဖန်တီးပေးသည်"""
    return f"""ဒီ {language} code ကို review လုပ်ပေးပါ:

```{language}
{code}
```

ပေးရမည့် feedback:
1. Code quality
2. Potential bugs
3. Improvement suggestions"""


@mcp.prompt()
def translate(text: str, from_lang: str, to_lang: str) -> str:
    """ဘာသာပြန် prompt ဖန်တီးပေးသည်"""
    return f"""ဒီ text ကို {from_lang} မှ {to_lang} သို့ ပြန်ပေးပါ:

"{text}"

မှတ်ချက်: သဘာဝကျပြီး ကြည့်ကောင်းအောင် ပြန်ပါ။"""


# Run server
if __name__ == "__main__":
    print("🚀 Myanmar MCP Server စတင်ပြီ!")
    mcp.run()
