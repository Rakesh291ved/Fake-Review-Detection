require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testLite() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite-preview-02-05" });
        // Wait, the list showed 'models/gemini-2.0-flash-lite-001'
        
        const modelName = "gemini-2.0-flash-lite-001";
        const model2 = genAI.getGenerativeModel({ model: modelName });

        const review = "This is honestly the BEST product ever!!! I am not even exaggerating, this is just AMAZING AMAZING AMAZING!!!";
        const prompt = `Analyze: "${review}". Provide JSON { "fake_score": 100 }`;

        console.log(`Sending prompt to ${modelName}...`);
        const result = await model2.generateContent(prompt);
        console.log("✅ Success:", result.response.text());
    } catch (error) {
        console.error("❌ FAILED:", error.message);
    }
}

testLite();
