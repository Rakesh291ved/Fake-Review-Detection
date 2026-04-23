require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listModels() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // The SDK might not have a direct listModels, but we can try to find the correct model name.
        // Usually, 'gemini-1.5-flash' works. Let's try 'gemini-1.5-flash-latest' or 'gemini-1.5-flash'
        
        const models = ['gemini-1.5-flash', 'gemini-1.5-flash-latest', 'gemini-1.5-pro', 'gemini-pro'];
        
        for (const modelName of models) {
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                await model.generateContent("test");
                console.log(`✅ Model '${modelName}' is AVAILABLE`);
                return;
            } catch (e) {
                console.log(`❌ Model '${modelName}' FAILED: ${e.message}`);
            }
        }
    } catch (error) {
        console.error("Listing FAILED:", error);
    }
}

listModels();
