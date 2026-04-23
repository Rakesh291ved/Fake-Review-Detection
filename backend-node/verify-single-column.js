const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const path = require('path');

async function testSingleColumnBulk() {
    const filePath = path.join(__dirname, 'test_reviews.csv');
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath));

    try {
        console.log("🚀 Testing Single-Column Bulk Analysis...");
        const response = await axios.post('http://localhost:3001/api/analyze-bulk', form, {
            headers: form.getHeaders()
        });
        console.log("✅ Success!");
        console.log("Summary:", JSON.stringify(response.data.summary, null, 2));
        console.log("Results (10 rows):");
        response.data.results.forEach((r, i) => {
            console.log(`${i+1}. [${r.is_fake ? 'FAKE' : 'REAL'}] Score: ${r.score}% | Text: ${r.text.substring(0, 50)}...`);
        });
    } catch (error) {
        console.error("❌ FAILED:", error.response ? error.response.data : error.message);
    }
}

testSingleColumnBulk();
