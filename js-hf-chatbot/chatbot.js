import { InferenceClient } from "@huggingface/inference";
import readline from "readline";
import dotenv from "dotenv";
import path from 'path';
import { fileURLToPath } from 'url';

// 1. Setup absolute paths to ensure .env is found
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

// 2. Safely validate the token
const token = process.env.HF_TOKEN;

if (!token) {
  console.error("CRITICAL ERROR: HF_TOKEN is missing in your .env file!");
  console.error("Searched in:", path.join(__dirname, '.env'));
  process.exit(1);
}

// 3. Initialize client by passing the token directly as a string
const client = new InferenceClient(token);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log("🤖 Agentic Chatbot Initialized! Type 'exit' to close.");
console.log("-".repeat(50));

// UPDATED SYSTEM PROMPT
let messages = [
  { 
    role: "system", 
    content: "You are a friendly, conversational assistant. You must chat normally. ONLY use the 'get_temperature' tool if the user explicitly asks 'what is the weather' or 'what is the temperature'. If the user says 'hello', 'hey', or asks anything else, do not mention the weather or the tool. Provide a normal, friendly greeting." 
  }
];

const tools = [
  {
    type: "function",
    function: {
      name: "get_temperature",
      description: "Get the current temperature of a specific city.",
      parameters: {
        type: "object",
        properties: {
          city: {
            type: "string",
            description: "The name of the city, e.g., Paris, Tokyo",
          },
        },
        required: ["city"],
      },
    },
  },
];

async function getTemperature(city) {
  try {
    console.log(`\n[⚙️ Agent is fetching the weather for ${city}...]`);
    const response = await fetch(`https://wttr.in/${city}?format=j1`);
    const data = await response.json();
    const tempC = data.current_condition[0].temp_C;
    return `The current temperature in ${city} is ${tempC}°C.`;
  } catch (error) {
    return `Could not find the temperature for ${city}.`;
  }
}

const chatLoop = () => {
  rl.question("\nYou: ", async (userInput) => {
    
    if (userInput.toLowerCase() === 'exit' || userInput.toLowerCase() === 'quit') {
      console.log("Chatbot: Goodbye!");
      rl.close();
      return;
    }

    messages.push({ role: "user", content: userInput });

    try {
      let response = await client.chatCompletion({
        model: "Qwen/Qwen2.5-7B-Instruct", 
        messages: messages,
        tools: tools,
        max_tokens: 512
      });

      let responseMessage = response.choices[0].message;

      if (responseMessage.tool_calls) {
        messages.push(responseMessage); 

        for (const toolCall of responseMessage.tool_calls) {
          if (toolCall.function.name === "get_temperature") {
            const args = JSON.parse(toolCall.function.arguments);
            const functionResult = await getTemperature(args.city);
            
            messages.push({
              role: "tool",
              tool_call_id: toolCall.id, 
              name: toolCall.function.name,
              content: functionResult
            });
          }
        }

        response = await client.chatCompletion({
          model: "Qwen/Qwen2.5-7B-Instruct",
          messages: messages,
          max_tokens: 512
        });
        
        responseMessage = response.choices[0].message;
      }

      console.log(`\nChatbot: ${responseMessage.content}`);
      messages.push({ role: "assistant", content: responseMessage.content });

    } catch (error) {
      console.error(`\n[!] An error occurred:`, error);
    }

    chatLoop();
  });
};

chatLoop();
