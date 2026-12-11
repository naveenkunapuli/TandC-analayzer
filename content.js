// content.js
document.getElementById('analyzeBtn').addEventListener('click', async () => {
    const btn = document.getElementById('analyzeBtn');
    btn.innerText = "Analyzing...";
    btn.disabled = true;

    // 1. Domain-based caching check
    const domain = window.location.hostname;
    const storage = await chrome.storage.local.get(domain);
    
    if (storage[domain] && (Date.now() - storage[domain].timestamp < 86400000)) {
        console.log("Loading from cache...");
        showResults(storage[domain].analysis);
        resetButton(btn);
        return;
    }

    // 2. Extract relevant text (skipping nav/footer)
    const bodyText = document.body.innerText; 
    const cleanText = bodyText.substring(0, 15000); // Limit input for API efficiency

    // 3. Send to background.js
    chrome.runtime.sendMessage({ action: "AI_ANALYZE", text: cleanText }, (response) => {
        if (response && response.result) {
            // Save to cache
            chrome.storage.local.set({ 
                [domain]: { analysis: response.result, timestamp: Date.now() } 
            });
            showResults(response.result);
        } else {
            alert("Error: " + (response ? response.error : "Unknown error"));
        }
        resetButton(btn);
    });
});

function resetButton(btn) {
    btn.innerText = "Analyze with AI";
    btn.disabled = true;
}