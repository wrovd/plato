import { getTg } from "../lib/telegram";

export default function Home() {
  const tg = getTg();

  return (
    <div className="min-h-screen bg-[#F4F3F1] px-4 py-10">
      <div className="max-w-[980px] mx-auto rounded-3xl bg-white p-6 shadow-[0_10px_28px_rgba(0,0,0,0.08)]">
        <h1 className="text-3xl font-extrabold tracking-[-0.4px] text-black">
          Plato — Telegram Web App
        </h1>
        <p className="mt-2 text-black/60">
          База проекта поднята. Дальше подключим товары → ячейки → привязки.
        </p>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#F4F3F1] p-4">
            <div className="text-sm text-black/60">Открыто внутри Telegram?</div>
            <div className="text-lg font-semibold text-black">
              {tg ? "Да ✅" : "Нет (в браузере это нормально) ⓘ"}
            </div>
          </div>

          <button
            className="rounded-2xl bg-black text-white py-4 font-semibold"
            onClick={() => tg?.showAlert?.("Plato внутри Telegram ✅")}
          >
            Тест Telegram Alert
          </button>
        </div>
      </div>
    </div>
  );
}