const MENU_ID = "sensora-check-selection";
const SENSORA_CHECK_URL = "https://www.sensora-ai.pp.ua/check";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: "Перевірити через Sensora AI",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId !== MENU_ID) return;

  const selectedText = info.selectionText;
  if (typeof selectedText !== "string" || selectedText.trim().length === 0) return;

  const destination = new URL(SENSORA_CHECK_URL);
  destination.searchParams.set("text", selectedText);
  void chrome.tabs.create({ url: destination.toString() });
});