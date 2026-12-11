// background.js
chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
    if (req.action === "AI_ANALYZE") {
        const API_KEY = "AIzaSyD7wtmCafmqSVyPGiPc8pHiNfdU8B2jYqM";
        // Native Gemini 2.5 Flash endpoint
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

        const promptInstruction = `
        Analyze the provided Terms & Conditions and return:
        1. Overall Risk Level (Low / Moderate / High)
        2. Risk Score (0–100)
        3. Section-wise analysis: Data Collection, Data Sharing, Payments & Refunds, Liability, Account Restrictions, Dispute Resolution.
        4. Identify unfair or one-sided clauses.
        5. Explain WHY each flagged clause matters to the user.
        6. Provide a plain-English summary (max 8 bullet points).

        Rules: Use clear headings, be concise, and be specific to this text.
        `;

        fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: `${promptInstruction}\n\nTerms Text: ${req.text}` }]
                }]
            })
        })
        .then(res => res.json())
        .then(data => {
            // Parse the Gemini-specific response path
            if (data.candidates && data.candidates[0].content.parts[0].text) {
                sendResponse({ result: data.candidates[0].content.parts[0].text });
            } else {
                sendResponse({ error: "Invalid API response structure." });
            }
        })
        .catch(err => sendResponse({ error: err.message }));

        return true; // Keeps the channel open for async response
    }
});