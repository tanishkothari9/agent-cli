import "dotenv/config";
import readline from "readline";
import { runAgent, resetConversation } from "./agent.js";

if (!process.env.GROQ_API_KEY) {
  console.error("Error: GROQ_API_KEY is not set. Get your free key at https://console.groq.com/keys");
  process.exit(1);
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function banner() {
  console.log("=========================================");
  console.log("       Website Cloner Agent v1.0         ");
  console.log("=========================================");
  console.log("Commands:");
  console.log("  Type any instruction to chat with the agent");
  console.log('  "reset" — clear conversation history');
  console.log('  "exit"  — quit\n');
  console.log('Try: "Clone the Scaler Academy website"\n');
}

function ask() {
  rl.question("You: ", async (input) => {
    const trimmed = input.trim();

    if (!trimmed) {
      ask();
      return;
    }

    if (trimmed.toLowerCase() === "exit") {
      console.log("Goodbye!");
      rl.close();
      process.exit(0);
    }

    if (trimmed.toLowerCase() === "reset") {
      resetConversation();
      console.log("[Conversation reset]\n");
      ask();
      return;
    }

    await runAgent(trimmed);
    ask();
  });
}

banner();
ask();
