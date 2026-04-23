require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } = require('@google/generative-ai');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');

const upload = multer({ dest: 'uploads/' });

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const FLASK_URL = process.env.FLASK_SERVICE_URL || 'http://127.0.0.1:5000';

// Gemini Setup - Models to try for resilience
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const GEMINI_MODELS = ["gemini-1.5-flash", "gemini-1.5-flash-8b", "gemini-1.5-pro", "gemini-flash-latest"];

async function analyzeWithGemini(review, productName = "Unknown Product") {
    const prompt = `
    Analyze this product review for authenticity AND relevance.
    Target Product: ${productName}
    Review Text: "${review}"
    
    STRICT CATEGORY VALIDATION:
    1. If the review is about a completely DIFFERENT product category (e.g., a shampoo review for a mobile phone), you MUST set "product_relevance" to 0.
    2. If the review is generic but could apply, set "product_relevance" between 40-70.
    3. If it specifically mentions features of ${productName}, set "product_relevance" to 90-100.

    Return ONLY a JSON object:
    {
        "score": (0-100, fake probability),
        "why": "explanation of relevance and authenticity",
        "is_ai": true/false,
        "rewrite": "a humanized version that actually reflects ${productName}",
        "product_relevance": (0-100),
        "grammar_score": (0-100),
        "grammar_notes": ["list of issues"]
    }
    STRICT JSON ONLY. No markdown backticks.
    `;

    for (const modelName of GEMINI_MODELS) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent(prompt);
            const responseText = result.response.text();
            
            // Robust JSON extraction
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            if (!jsonMatch) throw new Error("No JSON found");
            
            const rawData = JSON.parse(jsonMatch[0]);
            return {
                gemini_fake_score: rawData.score || 50,
                explanation: rawData.why || "Analysis complete.",
                is_ai_generated: rawData.is_ai || false,
                rewritten_review: rawData.rewrite || review,
                product_relevance: rawData.product_relevance || 100,
                grammar_score: rawData.grammar_score || 100,
                grammar_notes: rawData.grammar_notes || [],
                status: "success",
                model_used: modelName
            };
        } catch (error) {
            console.warn(`⚠️ Model ${modelName} failed or quota reached. Trying next...`);
        }
    }

    // If all models fail
    return {
        gemini_fake_score: 50,
        explanation: "AI Deep Analysis temporarily busy (Quota Reached).",
        is_ai_generated: null,
        rewritten_review: review,
        status: "error"
    };
}

app.get('/', (req, res) => {
    res.send('<h1>🚀 Fake Review Detection API Gateway is Running</h1><p>Send POST requests to <code>/api/analyze</code></p>');
});

app.get('/health', async (req, res) => {
    let mlServiceStatus = 'Offline';
    try {
        const flaskHealth = await axios.get(`${FLASK_URL}/health`, { timeout: 2000 });
        if (flaskHealth.status === 200) mlServiceStatus = 'Active';
    } catch (e) {
        mlServiceStatus = 'Offline';
    }

    res.json({ 
        status: 'Active', 
        services: {
            node_backend: 'Active',
            ml_service: mlServiceStatus,
            rule_engine: 'Active', // JS internal
            gemini_ai: process.env.GEMINI_API_KEY ? 'Connected' : 'Missing Key'
        }
    });
});

// Manual Category Guardrail for Feature 8
const detectCategoryMismatch = (productName, review) => {
    if (!productName) return false;
    const p = productName.toLowerCase();
    const r = review.toLowerCase();
    
    const electronics = ["mobile", "phone", "iphone", "computer", "laptop", "tablet", "camera", "electronics", "gadget"];
    const beauty = ["shampoo", "hair", "skin", "cream", "soap", "lotion", "wash", "beauty", "cosmetic", "face"];
    
    const isProductElec = electronics.some(word => p.includes(word));
    const isReviewBeauty = beauty.some(word => r.includes(word));
    
    const isProductBeauty = beauty.some(word => p.includes(word));
    const isReviewElec = electronics.some(word => r.includes(word));
    
    // Cross-check: If product is Electronics but review is about Beauty (or vice-versa)
    if ((isProductElec && isReviewBeauty) || (isProductBeauty && isReviewElec)) {
        return true;
    }
    return false;
};

// 3. Main Analysis Endpoint
app.post('/api/analyze', async (req, res) => {
    const { review, productName } = req.body;
    if (!review) return res.status(400).json({ error: 'Review text is required' });

    try {
        // 1. Call Flask ML Service
        const flaskRes = await axios.post(`${FLASK_URL}/predict`, { review });
        const { ml_fake_confidence, ml_label, rule_fake_confidence } = flaskRes.data;

        // 2. Call Gemini AI with Fallback
        const geminiData = await analyzeWithGemini(review, productName);

        // 3. Calculate Hybrid Final Score (Primary weighted average)
        let finalScore = (
            (ml_fake_confidence * 0.5) + 
            (rule_fake_confidence * 0.2) + 
            (geminiData.gemini_fake_score * 0.3)
        );

        // 4. FEATURE 8: Relevance Penalty Logic
        const isMismatch = detectCategoryMismatch(productName, review);
        
        // If product context is provided and relevance is low, spike the fake score
        if (productName && (geminiData.product_relevance < 70 || isMismatch)) {
            // If manual mismatch rule hits, force relevance to low and add massive penalty
            if (isMismatch) {
                geminiData.product_relevance = Math.min(geminiData.product_relevance, 5); // Force it low
                geminiData.explanation = `🚨 CATEGORY MISMATCH DETECTED: This review appears to be for a different product category (e.g. Beauty vs Electronics). ${geminiData.explanation}`;
            }
            
            const relevanceDeficit = (70 - geminiData.product_relevance);
            const penalty = isMismatch ? 60 : (relevanceDeficit * 1.5); 
            finalScore = Math.min(100, finalScore + penalty);
        }

        res.json({
            review,
            product_name: productName || "General",
            final_fake_score: Math.round(finalScore),
            is_fake: finalScore >= 50,
            ml_data: { ml_fake_confidence, ml_label },
            rule_data: { rule_fake_confidence },
            gemini_data: geminiData
        });

    } catch (error) {
        console.error('Analysis Error:', error.message);
        res.status(500).json({ error: 'Internal Server Error', details: error.message });
    }
});

// 4. Bulk Analysis Endpoint
app.post('/api/analyze-bulk', upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const results = [];
    let rowCount = 0;

    fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (data) => {
            if (rowCount < 500) {
                // Look for common review column names: text_, text, review, content
                const reviewText = data.text_ || data.text || data.review || data.content || Object.values(data)[0];
                if (reviewText && reviewText.trim()) {
                    results.push({ text: reviewText.trim() });
                    rowCount++;
                }
            }
        })
        .on('end', async () => {
            try {
                // Process in batches of 10 to avoid overwhelming the Flask service
                const analyzedResults = [];
                for (let i = 0; i < results.length; i += 10) {
                    const batch = results.slice(i, i + 10);
                    const batchPromises = batch.map(async (item) => {
                        try {
                            // Call Flask ML Service for each review (using local ML + Rules only for bulk)
                            const flaskRes = await axios.post(`${FLASK_URL}/predict`, { review: item.text });
                            const { ml_fake_confidence, rule_fake_confidence } = flaskRes.data;
                            
                            const finalScore = (
                                (ml_fake_confidence * 0.5) + 
                                (rule_fake_confidence * 0.2) + 
                                (50 * 0.3) // Baseline Gemini score for bulk
                            ).toFixed(2);

                            return {
                                text: item.text,
                                score: parseFloat(finalScore),
                                is_fake: parseFloat(finalScore) >= 50,
                                ml_score: ml_fake_confidence,
                                rule_score: rule_fake_confidence
                            };
                        } catch (e) {
                            return null;
                        }
                    });
                    const batchResults = await Promise.all(batchPromises);
                    analyzedResults.push(...batchResults.filter(r => r !== null));
                }

                // Clean up temp file
                fs.unlinkSync(req.file.path);

                const fakeCount = analyzedResults.filter(r => r.is_fake).length;
                res.json({
                    summary: {
                        total: analyzedResults.length,
                        fake_count: fakeCount,
                        genuine_count: analyzedResults.length - fakeCount,
                        fake_percentage: ((fakeCount / analyzedResults.length) * 100).toFixed(2)
                    },
                    results: analyzedResults
                });
            } catch (error) {
                console.error('Bulk Processing Error:', error);
                res.status(500).json({ error: 'Failed to process bulk analysis' });
            }
        })
        .on('error', (err) => {
            res.status(500).json({ error: 'CSV Parsing Error' });
        });
});

app.listen(PORT, () => {
    console.log(`🚀 Node Backend running at http://localhost:${PORT}`);
});
