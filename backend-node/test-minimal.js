require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testMinimal() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

        const review = "Amazing product!";
        // Removed JSON instruction, removed complex context
        const prompt = `Tell me if this review is fake: "${review}"`;

        console.log("Sending minimal prompt to gemini-flash-latest...");
        const result = await model.generateContent(prompt);
        console.log("✅ Success:", result.response.text());
    } catch (error) {
        console.error("❌ FAILED:", error.message);
    }
}

testMinimal();
