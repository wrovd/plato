import { init } from "@telegram-apps/sdk-react";

export function initTelegram() {
  try {
    init();
  } catch (e) {
    // В браузере вне Telegram SDK может ругаться — это ок для разработки.
    console.warn("Telegram SDK init skipped:", e);
  }
}