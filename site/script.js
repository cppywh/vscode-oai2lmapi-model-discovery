const buttons = document.querySelectorAll("[data-copy-target]");

for (const button of buttons) {
  button.addEventListener("click", async () => {
    const targetId = button.getAttribute("data-copy-target");
    const target = targetId ? document.getElementById(targetId) : null;
    const text = target ? target.innerText.trim() : "";

    if (!text) {
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      const oldText = button.textContent;
      button.textContent = "Copied";
      setTimeout(() => {
        button.textContent = oldText;
      }, 1400);
    } catch {
      button.textContent = "Copy failed";
    }
  });
}
