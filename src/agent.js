import "dotenv/config";
import OpenAI from "openai";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import * as tools from "./tools.js";

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

const MODELS = [
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
  "meta-llama/llama-4-scout-17b-16e-instruct",
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
];
let modelIndex = 0;

const TOOL_MAP = {
  writeFile: (args) => tools.writeFile(args.path, args.path?.endsWith(".html") ? cleanHTML(args.content) : args.content),
  readFile: (args) => tools.readFile(args.path),
  createDirectory: (args) => tools.createDirectory(args.path),
  executeCommand: (args) => tools.executeCommand(args.cmd),
  fetchWebpage: (args) => tools.fetchWebpage(args.url),
};

// Load CSS from the reference file at startup
const __dir = dirname(fileURLToPath(import.meta.url));
let REFERENCE_CSS = "";
try {
  const html = readFileSync(join(__dir, "scaler.html"), "utf-8");
  const match = html.match(/<style>([\s\S]*?)<\/style>/i);
  REFERENCE_CSS = match ? match[1].trim() : "";
  console.log("[Agent] Reference CSS loaded from scaler.html.\n");
} catch {
  console.log("[Agent] scaler.html not found — will generate without reference.\n");
}

const SYSTEM_PROMPT = `You are a Website Cloner Agent. Generate a Scaler Academy clone as one self-contained HTML file.

REASONING LOOP — exactly ONE JSON object per reply, no markdown, no extra text:
{ "step": "START|THINK|TOOL|OUTPUT", "content": "...", "tool_name": "only for TOOL", "tool_args": {} }

CRITICAL: One JSON per reply. Wait for OBSERVE. OUTPUT only after writeFile succeeds.

TOOLS: createDirectory({ path }), writeFile({ path, content })

RULES:
- START → THINK → TOOL → OBSERVE → THINK → ... → OUTPUT
- One tool per step. Never skip steps.

WORKFLOW:
1. createDirectory({ path: "./output/scaler" })
2. writeFile({ path: "./output/scaler/index.html", content: <complete HTML> })
3. OUTPUT

WHAT TO GENERATE:
A complete single-file HTML page. Use these EXACT <head> tags — do not alter URLs:
<link href="https://api.fontshare.com/v2/css?f[]=clash-grotesk@400,500,600,700&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

Copy the REFERENCE CSS verbatim into a <style> tag — do NOT rename selectors (e.g. keep "footer {" not ".footer {"). Then write the HTML body exactly as below — real content only, zero placeholders.
CRITICAL: Write ALL 13 sections completely. Do NOT stop until you have written </body></html>. The footer and sticky-footer MUST be included.

── SECTION 1: NAVBAR ──
<nav class="navbar">
  Logo: <img src="https://www.scaler.com/storyblok-assets/f/290352327034910/190x40/762eb27df8/scaler-logo.svg" height="32">
  nav-links: Why Scaler | Program | Stories | Instructors | Podcast
  nav-buttons: <a class="btn btn-outline">Login</a> <a class="btn btn-primary">Placement Report</a>

── SECTION 2: HERO ──
<section class="hero">
  <h1>Become the Professional Built for the <span>Next Decade in AI.</span></h1>
  <p>The investment that compounds. Strong technical foundations, AI integrated at every stage, and a curriculum that evolves as the market does.</p>
  hero-actions: <a class="btn btn-primary">Request A Callback</a> <a class="btn btn-outline">Book Free Live Class</a>
  hero-programs-scroller: 4 program-pill divs: "Modern Software & AI Engineering", "Data Science and ML with AI", "DevOps, Cloud & AI Platform", "Advanced AIML with Agentic AI"

── SECTION 3: VIDEO ──
<section class="video-section">
  <div class="video-wrapper"><iframe src="https://www.youtube.com/embed/SskjXcsbQLg" allowfullscreen></iframe></div>

── SECTION 4: BANNER 1 ──
<div class="banner">
  <p><i class="fa-solid fa-bolt" style="color:var(--primary-blue)"></i> Check how AI-Ready is your profile</p>
  <a class="btn btn-primary">Unlock Your Score Now</a>

── SECTION 5: WHY SCALER (dark) ──
<section id="why" class="why-scaler section-padding"><div class="container">
  <p style="text-transform:uppercase;letter-spacing:2px;font-size:0.9rem;margin-bottom:1rem">Why Scaler</p>
  <h2>Built Different, Designed to Last</h2>
  <p style="margin-bottom:3rem;font-size:1.1rem">Four things no other program gives you</p>
  4 feature-cards:
    1. <i class="fa-solid fa-microchip"> — "AI-Integrated Curriculum" — "Every phase is structured around how the best technical teams work today, with AI embedded in how problems are framed, built, and shipped."
    2. <i class="fa-solid fa-laptop-code"> — "AI Powered Platform" — "AI-assisted coding woven into every lab, assignment, and DSA problem with a 24x7 AI Companion that hints and critiques."
    3. <i class="fa-solid fa-infinity"> — "Lifelong Learning Access" — "The curriculum moves as the market does. When the industry shifts, your knowledge shifts with it at no extra cost."
    4. <i class="fa-solid fa-layer-group"> — "Strong Foundations" — "DSA. System design. Engineering judgment. AI makes those fundamentals hit harder not the other way around."
  <div class="partner-marquee"><p>AI-first curriculum built by 100+ engineers from top product companies worldwide.</p></div>

── SECTION 6: BANNER 2 ──
<div class="banner" style="background:white">
  <p><i class="fa-solid fa-rocket" style="color:var(--primary-blue)"></i> Ready to join Scaler and take your first step towards success?</p>
  <a class="btn btn-primary">DOWNLOAD BROCHURE</a>

── SECTION 7: PROGRAMS ──
<section id="programs" class="programs-detailed section-padding"><div class="container">
  <p style="...uppercase...">Program</p>
  <h2>Find the AI Path for your role</h2>
  program-tabs-container:
    sidebar (4 prog-tabs, first has class "active"): "AI Software Engineer ›" | "AI Data Scientist & ML" | "DevOps, Cloud & AI Platform" | "Advanced AI & ML"
    program-content (dark panel):
      <p style="uppercase...">For Engineers Building Apps & Systems</p>
      <h3>Modern Software & AI Engineering</h3>
      program-stats: "4.8+" (25K+ Ratings) | separator | "12" Months
      program-list (3 items):
        01 — "Strong engineering fundamentals —" DSA, system design, and backend architecture built to the depth product company interviews demand.
        02 — "AI woven into every lab —" with a 24x7 AI Companion that hints, critiques your approach, and pair-programs alongside you.
        03 — "Specialisation in Generative AI —" build, evaluate, and ship production AI systems as part of the programme.
      <a class="btn btn-outline" style="color:white;border-color:white;width:100%;margin-bottom:1rem">GO TO PROGRAM</a>
      <a class="btn btn-primary" style="width:100%;background:white;color:var(--dark-navy)">DOWNLOAD BROCHURE</a>

── SECTION 8: STORIES ──
<section id="stories" class="stories section-padding"><div class="container">
  <p style="text-transform:uppercase;letter-spacing:2px;font-size:0.9rem;margin-bottom:1rem;color:var(--text-muted);text-align:center">Stories</p>
  <h2>Real AI-era career moves, not generic success stories.</h2>
  <div class="story-grid"> — 4 story-cards:
    Card 1: story-hike "126% Hike" | name "Shivam Prakash" | role "Computer Scientist, Adobe" | before/now box: Ericsson → Adobe
    Card 2: story-video play icon | name "Rajesh Somasundaram" | role "ML Ops Engineer, NinjaCart" | before/now box: HERE Tech → NinjaCart
    Card 3: story-hike "214% Hike" | name "Divyanshu Tanter" | role "AI Researcher, Dassault Systems" | before/now box: Wipro → Dassault
    Card 4: story-video play icon | name "Arun M V" | role "Applied Scientist, GoKwik" | before/now box: Data Analyst → GoKwik
  Each card: name in bold dark-navy 1.2rem, role in text-muted, before/now in a bg-gray box with border-left:2px solid border-color

── SECTION 9: INSTRUCTORS ──
<section id="instructors" class="instructors section-padding"><div class="container">
  <p style="uppercase...">Instructors/Mentors</p>
  <h2>The People Behind Scaler</h2>
  <p>Instructors, mentors, and leaders from industry who shape what you learn and how you grow.</p>
  marquee-container: 7 instructor-cards:
    Anshuman Singh (Co-Founder Scaler) | Abhimanyu Saxena (Co-Founder Scaler) | Kedar Namdas (Ex-Google) | Pragy Agarwal (Ex-Media.net) | Tarun Malhotra (Ex-Microsoft) | Anshuman Singh (Co-Founder Scaler) | Abhimanyu Saxena (Co-Founder Scaler)

── SECTION 10: PODCAST ──
<section id="podcast" class="podcast section-padding"><div class="container">
  <p style="uppercase...">Podcast</p>
  <h2>Conversations with the people shaping AI</h2>
  <p>Founders, engineers, and researchers share what they are actually building, hiring for, and betting on</p>
  podcast-grid 3 pod-cards (each has pod-img with fa-play + pod-content):
    1. "Coding Isn't Enough to Build Great Products" — ft. Akhil Gupta (Founder Insights, NoBroker)
    2. "The Engineer of 2026 Will Look Very Different" — ft. Albert Strasheim (CTO @ Rippling)
    3. "Building AI Products That Actually Work" — ft. Gaurav Toshniwal (Founder @Sherlocks.ai)

── SECTION 11: HOW IT WORKS ──
<section class="how-it-works section-padding"><div class="container">
  <p style="uppercase...">How Scaler Works</p>
  <h2>This isn't an AI content library. It's a system built around AI-era progress.</h2>
  3 step-cards:
    01 — "AI-First Structured Curriculum" — "Not retrofitted. Rebuilt." — "Every module reflects how the best engineering and data teams work today with AI-assisted workflows, current interview standards, and the roles companies are hiring for now."
    02 — "1:1 Mentor Support" — "The people who guide you are also building the industry" — "Your mentors are active industry professionals, currently employed, currently hiring, currently solving the same problems you will face."
    03 — "Evaluated Practice" — "You learn it. You use it. You get evaluated on it." — "Projects land module by module, tied to real business cases and interview-ready builds. The distance between learning and application is zero."

── SECTION 12: FOOTER ──
<footer>
  <div class="footer-grid">
    <div class="footer-col">
      <img src="https://www.scaler.com/storyblok-assets/f/290352327034910/190x40/762eb27df8/scaler-logo.svg" alt="Scaler Logo" style="height:28px;margin-bottom:1.5rem;filter:grayscale(100%);opacity:0.7">
      <p style="color:var(--text-muted);font-size:0.9rem;line-height:1.6">InterviewBit Software Services Private Limited 5th Floor, Surya Park II 14, 3rd cross, Parappana Agrahar Electronic City Rd, Bengaluru, Karnataka 560100</p>
    </div>
    <div class="footer-col"><h5>Explore Scaler</h5><ul><li><a href="#">Software Engineering</a></li><li><a href="#">Data Science &amp; ML</a></li><li><a href="#">DevOps &amp; Cloud</a></li><li><a href="#">Advanced AI &amp; ML</a></li></ul></div>
    <div class="footer-col"><h5>Resources</h5><ul><li><a href="#">Alumni Reviews</a></li><li><a href="#">Blogs</a></li><li><a href="#">Contact Us</a></li><li><a href="#">Careers</a></li></ul></div>
    <div class="footer-col"><h5>Company</h5><ul><li><a href="#">About Us</a></li><li><a href="#">Become a Mentor</a></li><li><a href="#">Hire From Us</a></li><li><a href="#">Terms of Use</a></li></ul></div>
  </div>
  <div style="text-align:center;color:var(--text-muted);padding-top:2rem;border-top:1px solid var(--border-color);font-size:0.9rem">
    <p>&copy; 2026 InterviewBit Software Services Pvt. Ltd. All Rights Reserved.</p>
  </div>
</footer>

── SECTION 13: STICKY FOOTER ──
<div class="sticky-footer">
  <span>Need help? Talk to us at 08047939623 or</span>
  <a href="#">Request a Call ↗</a>
</div>

REFERENCE CSS (copy verbatim into <style> — do not alter any value):
${REFERENCE_CSS}`;

// Chat history
let messages = [];

export function resetConversation() {
  messages = [];
}

function cleanHTML(raw) {
  const start = raw.search(/<!DOCTYPE/i);
  return start !== -1 ? raw.slice(start) : raw;
}

function extractJSON(text) {
  let cleaned = text
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();

  const start = cleaned.indexOf("{");
  if (start === -1) throw new Error("No JSON found");

  let depth = 0, inString = false, escape = false;
  for (let i = start; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (escape) { escape = false; continue; }
    if (ch === "\\" && inString) { escape = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (ch === "{") depth++;
    if (ch === "}") { depth--; if (depth === 0) return JSON.parse(cleaned.slice(start, i + 1)); }
  }
  throw new Error("No complete JSON object found");
}

function printStep(parsed) {
  const { step, content, tool_name, tool_args } = parsed;
  switch (step) {
    case "START":   console.log(`\n[START] ${content}`); break;
    case "THINK":   console.log(`  [THINK] ${content}`); break;
    case "TOOL": {
      // Never print writeFile content — it's the full HTML
      const preview = tool_name === "writeFile"
        ? `{ "path": "${tool_args?.path}" }`
        : JSON.stringify(tool_args);
      console.log(`  [TOOL] ${tool_name}(${preview.length > 120 ? preview.slice(0, 120) + "..." : preview})`);
      break;
    }
    case "OBSERVE": console.log(`  [OBSERVE] ${String(content).slice(0, 200)}${String(content).length > 200 ? "..." : ""}`); break;
    case "OUTPUT":  console.log(`\n[OUTPUT] ${content}\n`); break;
  }
}

export async function runAgent(userMessage) {
  messages.push({ role: "user", content: userMessage });

  const MAX_ITERATIONS = 20;
  let iterations = 0;

  while (iterations < MAX_ITERATIONS) {
    iterations++;

    let responseText;
    let succeeded = false;
    while (modelIndex < MODELS.length) {
      const model = MODELS[modelIndex];
      try {
        const response = await groq.chat.completions.create({
          model,
          messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
          max_tokens: 7500,
          temperature: 0.2,
        });
        responseText = response.choices[0].message.content.trim();
        succeeded = true;
        break;
      } catch (err) {
        const is429or413 = err.message.includes("429") || err.message.includes("413") || err.message.includes("Rate limit") || err.message.includes("too large");
        if (is429or413 && modelIndex + 1 < MODELS.length) {
          modelIndex++;
          console.warn(`  [FALLBACK] Switching to model: ${MODELS[modelIndex]}`);
        } else {
          console.error(`[ERROR] Groq API error: ${err.message}`);
          break;
        }
      }
    }
    if (!succeeded) break;

    let parsed;
    try {
      parsed = extractJSON(responseText);
    } catch {
      // Fallback for writeFile when large HTML content breaks JSON.parse
      const toolMatch = responseText.match(/"tool_name"\s*:\s*"writeFile"/);
      const pathMatch = responseText.match(/"path"\s*:\s*"([^"]+\.html)"/);
      const contentStart = responseText.indexOf('"content":"');
      if (toolMatch && pathMatch && contentStart !== -1) {
        const rawContent = responseText.slice(contentStart + '"content":"'.length);
        const htmlEnd = rawContent.lastIndexOf("</html>");
        const htmlContent = htmlEnd !== -1
          ? rawContent.slice(0, htmlEnd + 7)
          : rawContent.replace(/"\s*\}\s*\}\s*$/, "");
        const filePath = pathMatch[1];
        console.log(`  [FALLBACK] Writing ${filePath}`);
        try {
          const result = await tools.writeFile(filePath, cleanHTML(htmlContent.replace(/\\n/g, "\n").replace(/\\"/g, '"').replace(/\\\\/g, "\\")));
          console.log(`  [OBSERVE] ${result}`);
          messages.push({ role: "assistant", content: JSON.stringify({ step: "TOOL", tool_name: "writeFile", tool_args: { path: filePath } }) });
          messages.push({ role: "user", content: JSON.stringify({ step: "OBSERVE", content: result }) });
          if (filePath.endsWith(".html")) {
            await tools.executeCommand(`open "${filePath}"`);
            console.log(`  [BROWSER] Opened ${filePath}`);
          }
          continue;
        } catch (writeErr) {
          console.error(`  [FALLBACK ERROR] ${writeErr.message}`);
        }
      }
      parsed = { step: "OUTPUT", content: responseText };
    }

    printStep(parsed);
    // Strip HTML body from stored assistant messages to keep history lean
    messages.push({ role: "assistant", content: JSON.stringify(
      parsed.step === "TOOL" && parsed.tool_name === "writeFile"
        ? { step: "TOOL", tool_name: "writeFile", tool_args: { path: parsed.tool_args?.path } }
        : parsed
    )});

    if (parsed.step === "OUTPUT") break;

    if (parsed.step === "START" || parsed.step === "THINK") {
      messages.push({ role: "user", content: "Continue." });
    }

    if (parsed.step === "TOOL") {
      const fn = TOOL_MAP[parsed.tool_name];
      let observeContent;

      if (!fn) {
        observeContent = `Tool "${parsed.tool_name}" not found. Available: ${Object.keys(TOOL_MAP).join(", ")}`;
      } else {
        try {
          observeContent = await fn(parsed.tool_args || {});
        } catch (err) {
          observeContent = `Tool error: ${err.message}`;
        }
      }

      const observe = { step: "OBSERVE", content: observeContent };
      printStep(observe);
      const stored = String(observeContent).length > 300
        ? String(observeContent).slice(0, 300) + "...[truncated]"
        : observeContent;
      messages.push({ role: "user", content: JSON.stringify({ step: "OBSERVE", content: stored }) });

      if (parsed.tool_name === "writeFile" && parsed.tool_args?.path?.endsWith(".html")) {
        await tools.executeCommand(`open "${parsed.tool_args.path}"`);
        console.log(`  [BROWSER] Opened ${parsed.tool_args.path}`);
      }
    }
  }

  if (iterations >= MAX_ITERATIONS) {
    console.log("[AGENT] Max iterations reached.\n");
  }
}
