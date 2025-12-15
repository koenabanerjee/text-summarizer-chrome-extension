const output = document.getElementById("output");
const loader = document.getElementById("loader");
const summarizeBtn = document.getElementById("summarize");
const copyBtn = document.getElementById("copy");
const clearBtn = document.getElementById("clear");

summarizeBtn.addEventListener("click", () => {
  output.classList.remove("empty");
  output.innerText = "Summarizing...";
  loader.classList.remove("hidden");
  summarizeBtn.disabled = true;

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.scripting.executeScript(
      {
        target: { tabId: tabs[0].id },
        func: () => window.getSelection().toString()
      },
      async (results) => {
        const selectedText = results[0]?.result;

        if (!selectedText || selectedText.trim() === "") {
          output.innerText = "No text selected!";
          loader.classList.add("hidden");
          summarizeBtn.disabled = false;
          return;
        }

        try {
          const response = await fetch("http://localhost:3000/summarize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: selectedText })
          });

          const result = await response.json();
          output.innerText = result.summary || "Failed to summarize.";

        } catch (err) {
          output.innerText = "Backend not running!";
          console.error(err);
        }

        loader.classList.add("hidden");
        summarizeBtn.disabled = false;
      }
    );
  });
});

copyBtn.addEventListener("click", () => {
  navigator.clipboard.writeText(output.innerText);
});

clearBtn.addEventListener("click", () => {
  output.innerText = "Select text on any page and click summarize";
  output.classList.add("empty");
  loader.classList.add("hidden");
});
