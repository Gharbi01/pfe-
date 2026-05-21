import dotenv from "dotenv";
import fs from "fs";
import readline from "readline";
import { GoogleGenerativeAI } from "@google/generative-ai";
import xlsx from "xlsx";

dotenv.config();
const memory = [];
// Gemini client
const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Load system prompt
console.log("Loading system prompt...");
console.log("KEY:", process.env.GEMINI_API_KEY);

const SYSTEM_PROMPT = fs.readFileSync(
  "./prompts/system.txt",
  "utf8"
);

console.log("System prompt loaded");

// CLI interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});
function readExcel() {
  const file = xlsx.readFile("./data/products.xlsx");

  const sheetName = file.SheetNames[0];
  const sheet = file.Sheets[sheetName];

  const data = xlsx.utils.sheet_to_json(sheet);

  return data;
}
// Chat function
async function chat(message) {
  const model = ai.getGenerativeModel({ model: "gemini-2.5-flash" });

  const excelData = readExcel();

  const prompt = `
You are a Tunisian assistant speaking Derja.

You have access to this dataset (Excel data):

${JSON.stringify(excelData)}

Rules:
- answer ONLY using this data
- if not found say "ma fhmtech fil data"
- speak Derja naturally

User: ${message}
Assistant:
`;

  const result = await model.generateContent(prompt);
  const response = await result.response;

  return response.text();
}
// Loop chat
async function startChat() {
  console.log("\n🤖 Derja Agent started (type 'exit' to quit)\n");

  const ask = () => {
    rl.question("You: ", async (input) => {
      if (input.toLowerCase() === "exit") {
        console.log("Bye 👋");
        rl.close();
        return;
      }

      // Save user message
      memory.push({
        role: "User",
        text: input,
      });

      const reply = await chat(input);

      console.log("AI:", reply);

      // Save AI response
      memory.push({
        role: "Assistant",
        text: reply,
      });

      ask();
    });
  };

  ask();
}

startChat();