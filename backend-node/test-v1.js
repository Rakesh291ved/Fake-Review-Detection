require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testV1() {
    try {
        // Switching to stable v1
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // We can't easily change apiVersion in this SDK version without deep config
        // But we can try 'gemini-1.5-flash-latest' which is usually more stable
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });

        const review = "Amazing product!";
        const prompt = `Analyze this review: "${review}". Return JSON { "score": 100 }`;

        console.log("Sending prompt to gemini-1.5-flash-latest...");
        const result = await model.generateContent(prompt);
        console.log("✅ Success:", result.response.text());
    } catch (error) {
        console.error("❌ FAILED:", error.message);
    }
}

testV1();
