require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testPrompt() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

        const review = "This is honestly the BEST product I have ever used in my entire life!!! AMAZIIIING!!!";
        const prompt = `
            Analyze this product review for authenticity:
            "${review}"

            Provide the response in the following JSON format ONLY:
            {
                "gemini_fake_score": (number 0-100),
                "explanation": "A concise explanation of why this review might be fake or genuine.",
                "is_ai_generated": (true/false),
                "rewritten_review": "If the review is likely fake, provide a natural, genuine-sounding human version. SOUND LIKE A REAL CUSTOMER. Avoid marketing cliches like 'amazing' or 'best ever'. Include specific, balanced details. If it's already genuine, return the original text."
            }
        `;

        console.log("Sending prompt...");
        const result = await model.generateContent(prompt);
        console.log("✅ Success:", result.response.text());
    } catch (error) {
        console.error("❌ FAILED:", error);
    }
}

testPrompt();
