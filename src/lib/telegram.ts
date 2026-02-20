export type TelegramWebApp = {
  ready: () => void;
  expand: () => void;
  showAlert?: (message: string) => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
};

export function getTg(): TelegramWebApp | null {
  return (globalThis as any)?.Telegram?.WebApp ?? null;
}

export function tgInit() {
  const tg = getTg();
  if (!tg) return;

  try {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.("#F4F3F1");
    tg.setBackgroundColor?.("#F4F3F1");
  } catch {
    // ignore
  }
}