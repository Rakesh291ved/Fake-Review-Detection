require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testProLatest() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-pro-latest" });

        const review = "This is honestly the BEST product ever!!! I am not even exaggerating, this is just AMAZING AMAZING AMAZING!!!";
        const prompt = `Analyze: "${review}". Provide JSON { "fake_score": 100 }`;

        console.log("Sending prompt to gemini-pro-latest...");
        const result = await model.generateContent(prompt);
        console.log("✅ Success:", result.response.text());
    } catch (error) {
        console.error("❌ FAILED:", error.message);
    }
}

testProLatest();
