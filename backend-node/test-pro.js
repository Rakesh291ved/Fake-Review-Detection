require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testPrompt() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // Using 'gemini-pro' or 'gemini-1.0-pro'
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        const review = "This is honestly the BEST product I have ever used in my entire life!!! AMAZIIIING!!!";
        const prompt = `
            Analyze this product review for authenticity:
            "${review}"

            Provide the response in the following JSON format:
            {
                "gemini_fake_score": 50,
                "explanation": "test",
                "is_ai_generated": false,
                "rewritten_review": "test"
            }
        `;

        console.log("Sending prompt to gemini-pro...");
        const result = await model.generateContent(prompt);
        console.log("✅ Success:", result.response.text());
    } catch (error) {
        console.error("❌ FAILED:", error.message);
    }
}

testPrompt();
