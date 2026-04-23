require('dotenv').config();
const { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } = require('@google/generative-ai');

async function testSafety() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ 
            model: "gemini-flash-latest",
            safetySettings: [
                { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
                { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
                { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
                { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
            ]
        });

        const review = "This is honestly the BEST product ever!!! I am not even exaggerating, this is just AMAZING AMAZING AMAZING!!! Everyone should buy this right now without even thinking twice. Limited offer, don’t miss it guys!!! I bought one and now I’m planning to buy 5 more because it is just that good. The quality is unbelievable and it works like magic. Trust me, you will regret if you don’t buy this immediately!!!";
        const prompt = `Analyze: "${review}". Return JSON { "score": 100 }`;

        console.log("Sending prompt with BLOCK_NONE...");
        const result = await model.generateContent(prompt);
        console.log("✅ Success:", result.response.text());
    } catch (error) {
        console.error("❌ FAILED:", error.message);
    }
}

testSafety();
