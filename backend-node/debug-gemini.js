require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGemini() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        console.log("Testing Gemini with API Key:", process.env.GEMINI_API_KEY.substring(0, 5) + "...");
        const result = await model.generateContent("Say hello world in JSON format: { 'message': '...' }");
        console.log("Response text:", result.response.text());
    } catch (error) {
        console.error("DEBUG ERROR:", error);
    }
}

testGemini();
