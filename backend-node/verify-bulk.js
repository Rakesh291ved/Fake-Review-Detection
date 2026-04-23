const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const path = require('path');

async function testBulk() {
    const filePath = 'd:\\vs\\Fake-Reviews-Detection\\ml-service\\fake reviews dataset1.csv';
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath));

    try {
        console.log("🚀 Testing Bulk Analysis and waiting for results...");
        const response = await axios.post('http://localhost:3001/api/analyze-bulk', form, {
            headers: form.getHeaders()
        });
        console.log("✅ Success!");
        console.log("Summary:", JSON.stringify(response.data.summary, null, 2));
        console.log("First 3 results:", JSON.stringify(response.data.results.slice(0, 3), null, 2));
    } catch (error) {
        console.error("❌ FAILED:", error.response ? error.response.data : error.message);
    }
}

testBulk();
