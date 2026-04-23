require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testFinal() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

        const review = "This is honestly the BEST product I have ever used in my entire life!!! AMAZIIIING!!!";
        // Simplified prompt, avoiding overly technical JSON instructions that might trigger filters
        const prompt = `
            Analyze this product review: "${review}"
            
            Return a JSON object with these fields:
            - score: (0 to 100, where 100 is very suspicious)
            - why: (one sentence explanation)
            - is_ai: (true or false)
            - rewrite: (a natural, human-sounding version of the review)
        `;

        console.log("Sending refined prompt to gemini-flash-latest...");
        const result = await model.generateContent(prompt);
        console.log("✅ Success:", result.response.text());
    } catch (error) {
        console.error("❌ FAILED:", error.message);
    }
}

testFinal();
