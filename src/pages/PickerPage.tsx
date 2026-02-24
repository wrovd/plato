import { useState, useEffect } from "react";
import {
  Section,
  List,
  Cell,
  Button,
  Banner,
  Placeholder,
  Progress,
  Input,
} from "@telegram-apps/telegram-ui";

// --- Состояния сборки ---
type Step =
  | "idle"
  | "show-item"
  | "scan-rack"
  | "scan-item"
  | "done";

type Mode = "fast" | "strict" | null;

// --- Иконки в стиле Telegram (outline, currentColor) ---
const Icon = {
  Box: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7l9-4 9 4-9 4-9-4Z" />
      <path d="M3 7v10l9 4 9-4V7" />
      <path d="M12 11v10" />
    </svg>
  ),
  Rack: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </svg>
  ),
  Barcode: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6v12" />
      <path d="M7 6v12" />
      <path d="M10 6v12" />
      <path d="M14 6v12" />
      <path d="M17 6v12" />
      <path d="M20 6v12" />
    </svg>
  ),
  Check: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  ),
  Camera: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7h4l2-2h6l2 2h4v12H3z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  ),
};

export default function PickerPage() {
  const [step, setStep] = useState<Step>("idle");
  const [mode, setMode] = useState<Mode>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [rackCode, setRackCode] = useState("");
  const [itemCode, setItemCode] = useState("");

  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 900);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Мок-данные
  const items = [
    {
      name: "Чехол iPhone 15 Pro Black",
      brand: "MosSeller Premium",
      rack: "A3",
      cell: "12",
      image: "https://images.unsplash.com/photo-1603898037225-1a4f1e9bdfb2?auto=format&fit=crop&w=800&q=60",
    },
    {
      name: "Чехол Samsung S23 Clear",
      brand: "MosSeller Clear Series",
      rack: "B1",
      cell: "04",
      image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=60",
    },
  ];

  const currentItem = items[currentIndex];

  // --- Экран старта ---
  if (step === "idle") {
    return (
      <div
        style={{
          padding: isDesktop ? 24 : 16,
          maxWidth: isDesktop ? 1100 : 760,
          margin: "0 auto",
        }}
      >
        <Section header="Сборка заказа">
          <List>
            <Cell before={<Icon.Box />} subtitle={`Позиций: ${items.length}`}>
              Магазин: OZON Москва
            </Cell>
          </List>
        </Section>

        <Section header="Режим сборки">
          <List>
            <Cell
              before={<Icon.Box />}
              subtitle="Без сканирования. Сборщик уверен в расположении."
              onClick={() => {
                setMode("fast");
                setStep("show-item");
              }}
            >
              Быстрый
            </Cell>

            <Cell
              before={<Icon.Barcode />}
              subtitle="Проверка стеллажа и товара через штрихкод."
              onClick={() => {
                setMode("strict");
                setStep("show-item");
              }}
            >
              Тщательный
            </Cell>
          </List>
        </Section>
      </div>
    );
  }

  // --- Завершение ---
  if (step === "done") {
    return (
      <div
        style={{
          padding: isDesktop ? 24 : 16,
          maxWidth: isDesktop ? 1100 : 760,
          margin: "0 auto",
        }}
      >
        <Placeholder header="Сборка завершена" description="Все позиции успешно собраны">
          <Icon.Check />
        </Placeholder>

        <div style={{ marginTop: 20 }}>
          <Button
            stretched
            mode="filled"
            onClick={() => {
              setCurrentIndex(0);
              setMode(null);
              setStep("idle");
            }}
          >
            Вернуться к заказам
          </Button>
        </div>
      </div>
    );
  }

  // --- Основной экран сборки ---
  return (
    <div
      style={{
        padding: isDesktop ? 20 : 14,
        maxWidth: isDesktop ? 1100 : 760,
        margin: "0 auto",
        minHeight: "100vh",
        display: "flex",
        alignItems: "flex-start",
      }}
    >
      <div
        style={
          isDesktop
            ? {
                display: "grid",
                gridTemplateColumns: "0.8fr 1.2fr",
                gap: 20,
                alignItems: "start",
                width: "100%",
              }
            : { display: "grid", gap: 14, width: "100%" }
        }
      >
        <div style={isDesktop ? { position: "sticky", top: 20 } : {}}>
          <Section
            header={
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>Прогресс</span>

                {currentIndex > 0 && (
                  <Button
                    size="s"
                    mode="bezeled"
                    onClick={() => {
                      setRackCode("");
                      setItemCode("");
                      setCurrentIndex((prev) => prev - 1);
                      setStep("show-item");
                    }}
                  >
                    ← Назад
                  </Button>
                )}
              </div>
            }
          >
            <List>
              <Cell subtitle={`${currentIndex + 1} из ${items.length}`}>
                Позиция заказа
              </Cell>
            </List>

            <div style={{ padding: "8px 16px" }}>
              <Progress value={((currentIndex + 1) / items.length) * 100} />
            </div>
          </Section>
        </div>

        <div>
          <Section header="Текущий товар">
            <div
              style={{
                borderRadius: 20,
                overflow: "hidden",
                marginBottom: 16,
                border: "1px solid rgba(0,0,0,0.06)",
                boxShadow: "0 6px 24px rgba(0,0,0,0.06)",
              }}
            >
              <img
                src={currentItem.image}
                alt={currentItem.name}
                style={{ width: "100%", height: isDesktop ? 280 : 200, objectFit: "cover", display: "block" }}
              />
            </div>

            <List>
              <Cell before={<Icon.Box />} subtitle="Наименование">
                {currentItem.name}
              </Cell>
              <Cell before={<Icon.Box />} subtitle="Бренд">
                {currentItem.brand}
              </Cell>
              <Cell before={<Icon.Rack />} subtitle="Стеллаж">
                {currentItem.rack}
              </Cell>
              <Cell before={<Icon.Box />} subtitle="Ячейка">
                {currentItem.cell}
              </Cell>
            </List>
          </Section>

          {step === "show-item" && mode === "strict" && (
            <div style={{ marginTop: 14 }}>
              <Button stretched size="l" mode="filled" onClick={() => setStep("scan-rack")}>
                Сканировать стеллаж
              </Button>
            </div>
          )}

          {step === "show-item" && mode === "fast" && (
            <div style={{ marginTop: 14 }}>
              <Button
                stretched
                size="l"
                mode="filled"
                onClick={() => {
                  if (currentIndex + 1 < items.length) {
                    setCurrentIndex((prev) => prev + 1);
                  } else {
                    setStep("done");
                  }
                }}
              >
                Позиция собрана
              </Button>
            </div>
          )}

          {step === "scan-rack" && (
            <div style={{ marginTop: 14 }}>
              <Banner header="Сканирование стеллажа" before={<Icon.Barcode />}>
                Камера активирована (demo). Наведите на штрихкод стеллажа {currentItem.rack}
              </Banner>

              <div style={{ marginTop: 14 }}>
                <Input
                  header="Штрихкод стеллажа"
                  placeholder="Сканируйте или введите вручную"
                  value={rackCode}
                  onChange={(e) => setRackCode(e.target.value)}
                />
              </div>

              <div
                style={{
                  marginTop: 14,
                  display: "grid",
                  gap: 12,
                }}
              >
                <Button
                  stretched
                  mode="bezeled"
                  size="l"
                  before={<Icon.Camera />}
                  onClick={() => {
                    setRackCode(`RACK-${currentItem.rack}-001`);
                  }}
                >
                  Открыть камеру (demo)
                </Button>

                <Button stretched mode="filled" onClick={() => {
                  if (!rackCode) return;
                  setStep("scan-item");
                }}>
                  Стеллаж подтверждён
                </Button>
              </div>
            </div>
          )}

          {step === "scan-item" && (
            <div style={{ marginTop: 14 }}>
              <Banner header="Сканирование товара" before={<Icon.Barcode />}>
                Камера активирована (demo). Наведите на штрихкод товара
              </Banner>

              <div style={{ marginTop: 14 }}>
                <Input
                  header="Штрихкод товара"
                  placeholder="Сканируйте или введите вручную"
                  value={itemCode}
                  onChange={(e) => setItemCode(e.target.value)}
                />
              </div>

              <div
                style={{
                  marginTop: 14,
                  display: "grid",
                  gap: 12,
                }}
              >
                <Button
                  stretched
                  mode="bezeled"
                  size="l"
                  before={<Icon.Camera />}
                  onClick={() => {
                    setItemCode(`ITEM-${currentIndex + 1}-CODE`);
                  }}
                >
                  Открыть камеру (demo)
                </Button>

                <Button
                  stretched
                  mode="filled"
                  onClick={() => {
                    if (!itemCode) return;
                    setRackCode("");
                    setItemCode("");
                    if (currentIndex + 1 < items.length) {
                      setCurrentIndex((prev) => prev + 1);
                      setStep("show-item");
                    } else {
                      setStep("done");
                    }
                  }}
                >
                  Товар подтверждён
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}