# Website Cloner Agent

A conversational CLI agent that clones the **Scaler Academy website** by reasoning through the task step-by-step and generating a fully working HTML/CSS/JS file. Powered by Llama 3.3 (via Groq) with automatic model fallback.

## Demo

▶️ [Watch the demo on YouTube](https://youtu.be/nd5oLjvnkGY)

## How It Works

The agent follows a strict reasoning loop for every instruction:

```
START → THINK → TOOL → OBSERVE → THINK → ... → OUTPUT
```

| Step      | Description                                            |
|-----------|--------------------------------------------------------|
| `START`   | Understands the user's request                         |
| `THINK`   | Reasons about what to do next (repeats as needed)      |
| `TOOL`    | Calls exactly one tool per step                        |
| `OBSERVE` | Processes the tool result before continuing            |
| `OUTPUT`  | Delivers the final answer to the user                  |

The agent never completes everything in one step — it loops through THINK → TOOL → OBSERVE until the task is fully done.

## Features

- **Conversational CLI** — chat naturally in the terminal, maintain conversation history across turns
- **Structured reasoning loop** — every action is preceded by reasoning, every tool result is observed before the next step
- **Multi-model fallback** — automatically switches across Llama 3.3 70B → Llama 3.1 8B → Llama 4 Scout → GPT-OSS 120B if a rate limit is hit
- **Auto-opens in browser** — generated HTML is opened automatically after writing
- **Robust JSON extraction** — bracket-depth parser handles large HTML content that breaks standard JSON.parse

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure API key

```bash
cp .env.example .env
```

Edit `.env` and add your Groq API key:

```
GROQ_API_KEY=your_key_here
```

Get a free key at [console.groq.com/keys](https://console.groq.com/keys)

### 3. Run the agent

```bash
npm start
```

## Usage

```
=========================================
       Website Cloner Agent v1.0
=========================================
Commands:
  Type any instruction to chat with the agent
  "reset" — clear conversation history
  "exit"  — quit

Try: "Clone the Scaler Academy website"

You: Clone the Scaler Academy website

[START] Cloning the Scaler Academy website

  [THINK] I need to create the output directory first, then write the HTML file.
  [TOOL] createDirectory({"path":"./output/scaler"})
  [OBSERVE] ✓ Directory created: ./output/scaler

  [THINK] Directory is ready. Now I'll write the complete HTML  13 sections.
  [TOOL] writeFile({ "path": "./output/scaler/index.html" })
  [OBSERVE] ✓ File written: ./output/scaler/index.html
  [BROWSER] Opened ./output/scaler/index.html

[OUTPUT] Done! Scaler clone saved to ./output/scaler/index.html
```

### CLI Commands

| Command   | Action                          |
|-----------|---------------------------------|
| Any text  | Send an instruction to the agent|
| `reset`   | Clear conversation history      |
| `exit`    | Quit the agent                  |

## Available Tools

| Tool              | Description                                  |
|-------------------|----------------------------------------------|
| `fetchWebpage`    | Fetches raw HTML of any URL (first 3000 chars)|
| `writeFile`       | Writes a file to disk                        |
| `createDirectory` | Creates a directory                          |
| `executeCommand`  | Runs a shell command                         |
| `readFile`        | Reads a file from disk                       |

## Output

Generated files are saved to `./output/scaler/index.html`. The clone is a single self-contained file (all CSS in `<style>`, all JS in `<script>`) and includes:

- **Navbar** — sticky navigation with Scaler logo, nav links, and CTA buttons
- **Hero Section** — large headline with gradient text, subtext, CTAs, and program pills scroller
- **Video Section** — embedded YouTube walkthrough
- **Why Scaler** — dark feature grid with icons
- **Programs** — tabbed sidebar with dark content panel
- **Success Stories** — alumni cards with salary hike percentages
- **Instructors** — animated marquee of mentor cards
- **Podcast** — episode grid
- **How It Works** — numbered step cards
- **Footer** — logo, address, and link columns
- **Sticky Footer** — fixed bottom bar with callback CTA

## Project Structure

```
agent-cli/
├── src/
│   ├── index.js          # CLI entry point — readline loop, reset/exit commands
│   ├── agent.js          # Groq-powered reasoning loop, model fallback, JSON extraction
│   ├── tools.js          # Tool implementations fetch,    # Reference template — CSS is extracted and injected into prompt
├── output/               # Generated website files (created at runtime, git-ignored)
├── .env.example          # Environment variable template
├── package.json
└── README.md
```

## Models Used

The agent tries models in this order, falling back automatically on rate limits:

1. `llama-3.3-70b-versatile` — primary
2. `llama-3.1-8b-instant`
3. `meta-llama/llama-4-scout-17b-16e-instruct`
4. `openai/gpt-oss-120b`
5. `openai/gpt-oss-20b`

All models are accessed through the [Groq](https://groq.com) API using the OpenAI-compatible SDK.
