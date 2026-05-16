console.log("✅ content.js injected on:", location.href);

// ---------- SAFE HELPER ----------
function safeSendMessage(message) {
  try {
    if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id) {
      chrome.runtime.sendMessage(message);
    }
  } catch (err) {
    console.warn("⚠️ Extension context invalidated, message ignored");
  }
}

// ---------- RECEIVE TOKEN ----------
window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  if (event.data?.type !== "MEMORY_AUTH_TOKEN") return;

  safeSendMessage({
    type: "SET_TOKEN",
    token: event.data.token
  });
});

// ---------- CAPTURE REQUESTS ----------
try {
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg || msg.action !== "CAPTURE") return;

    if (msg.captureType === "page") {
      sendResponse({
        type: "page",
        url: location.href,
        title: document.title,
        content: document.body.innerText.slice(0, 5000),
        selectedText: window.getSelection()?.toString() || "",
        timestamp: Date.now()
      });
    }

    if (msg.captureType === "selection") {
      sendResponse({
        type: "selection",
        url: location.href,
        title: document.title,
        selectedText: window.getSelection()?.toString() || "",
        timestamp: Date.now()
      });
    }

    return true; // IMPORTANT for async response safety
  });
} catch (err) {
  console.warn("⚠️ Extension context invalidated (listener not attached)");
}
