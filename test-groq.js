const axios = require('axios');

const GROQ_KEY = 'YOUR_GROQ_API_KEY_HERE'; // DO NOT COMMIT SECRETS
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

async function test() {
  try {
    const response = await axios.post(GROQ_URL, {
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: "Output valid JSON: { 'status': 'ok' }" },
        { role: "user", content: "Test this." }
      ],
      response_format: { type: "json_object" }
    }, {
      headers: { Authorization: `Bearer ${GROQ_KEY}` }
    });

    console.log("Success! Groq Output:", response.data.choices[0].message.content);
  } catch (err) {
    if (err.response) {
      console.error("API ERROR:", err.response.status, err.response.data);
    } else {
      console.error("ERROR:", err.message);
    }
  }
}
test();
