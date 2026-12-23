export const OPEN_EVENT = "pixelmart:assistant";
export const CHAT_KEY = "pixelmart-chat";

// Opens the chat bubble from anywhere on the page
export const openAssistant = () => window.dispatchEvent(new Event(OPEN_EVENT));

// The conversation lives in this browser tab only, and ends when the user logs out
export const readChat = () => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CHAT_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};
export const saveChat = (messages) => {
  try {
    sessionStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-30)));
  } catch {
    // Storage can be blocked; the chat still works for this page
  }
};
export const clearChat = () => {
  try {
    sessionStorage.removeItem(CHAT_KEY);
  } catch {
    // Nothing to clear
  }
};
