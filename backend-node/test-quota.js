require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGemini() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // Using 'gemini-1.5-flash' which corresponds to 'models/gemini-1.5-flash'
        // Let's try 'gemini-1.5-flash' again but maybe it was a transient error?
        // Actually, let's try 'gemini-1.5-flash-latest' or just 'gemini-1.5-flash'
        
        const modelsToTry = ['gemini-1.5-flash', 'gemini-flash-latest', 'gemini-2.0-flash-lite', 'gemini-pro-latest'];
        
        for (const modelName of modelsToTry) {
            console.log(`Checking ${modelName}...`);
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent("hello");
                console.log(`✅ Success with ${modelName}:`, result.response.text());
                return;
            } catch (e) {
                console.log(`❌ Failed with ${modelName}:`, e.message);
            }
        }
    } catch (error) {
        console.error("DEBUG ERROR:", error);
    }
}

testGemini();
