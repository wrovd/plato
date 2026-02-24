import { useMemo, useState } from "react";
import { Section, List, Button, Input, Banner, Placeholder } from "@telegram-apps/telegram-ui";
import { useNavigate } from "react-router-dom";

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export default function ItemsPage() {
  const [name, setName] = useState("");
  const [deviceModel, setDeviceModel] = useState("");
  const [series, setSeries] = useState("");
  const [code, setCode] = useState("");
  const [cell, setCell] = useState("");
  const [rack, setRack] = useState("");

  const isMobile = isMobileDevice();
  const isDesktop =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(min-width: 860px)").matches;

  const nav = useNavigate();

  const Icon = useMemo(() => {
    const stroke = {
      stroke: "currentColor",
      strokeWidth: 1.8,
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const,
    };

    return {
      Item: () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M6 4h12v16H6z" {...stroke} />
          <path d="M9 8h6" {...stroke} />
          <path d="M9 12h6" {...stroke} />
        </svg>
      ),
      QR: () => (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M4 4h6v6H4z" {...stroke} />
          <path d="M14 4h6v6h-6z" {...stroke} />
          <path d="M4 14h6v6H4z" {...stroke} />
          <path d="M14 14h2v2h-2z" {...stroke} />
          <path d="M18 14h2v6h-6v-2" {...stroke} />
        </svg>
      ),
      Barcode: () => (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M4 6v12" {...stroke} />
          <path d="M7 6v12" {...stroke} />
          <path d="M10 6v12" {...stroke} />
          <path d="M14 6v12" {...stroke} />
          <path d="M17 6v12" {...stroke} />
          <path d="M20 6v12" {...stroke} />
        </svg>
      ),
    };
  }, []);

  const normalizeCode = (v: string) => v.replace(/\D/g, "").slice(0, 4);

  const generateCode = () => {
    const random = Math.floor(1000 + Math.random() * 9000);
    setCode(String(random));
  };

  const openPrintWindow = (digits: string) => {
    const w = window.open("about:blank", "_blank", "popup=yes,width=520,height=720");
    if (!w) {
      alert("Не удалось открыть окно печати. Проверь, не блокирует ли браузер всплывающие окна.");
      return;
    }

    const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Plato — этикетка ${digits}</title>
  <style>
    @page { margin: 8mm; }
    html, body { height: 100%; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
      color: #111;
    }
    .wrap {
      display: grid;
      place-items: center;
      padding: 10px;
    }
    .label {
      width: 70mm;
      border-radius: 6mm;
      border: 1px solid rgba(0,0,0,0.08);
      padding: 8mm;
      display: grid;
      gap: 6mm;
    }
    .title {
      font-weight: 700;
      font-size: 18pt;
      letter-spacing: 0.12em;
      text-align: center;
    }
    .sub {
      font-size: 9pt;
      opacity: 0.65;
      text-align: center;
      margin-top: -2mm;
    }
    .barcode {
      width: 100%;
      display: grid;
      place-items: center;
    }
    svg { max-width: 100%; }
    .hint {
      font-size: 8pt;
      opacity: 0.55;
      text-align: center;
      margin-top: 1mm;
    }
    @media print {
      .noprint { display: none; }
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="label">
      <div>
        <div class="title">${digits}</div>
        <div class="sub">Plato · товар</div>
      </div>

      <div class="barcode">
        <svg id="barcode"></svg>
        <div class="hint">Штрихкод: CODE128</div>
      </div>
    </div>

    <div class="noprint" style="margin-top: 12px; opacity: .65; font-size: 12px;">
      Если окно не печатает автоматически — нажми Ctrl/Cmd + P.
    </div>
  </div>

  <script src="https://unpkg.com/jsbarcode@3.11.6/dist/JsBarcode.all.min.js"></script>
  <script>
    (function () {
      try {
        if (window.JsBarcode) {
          JsBarcode("#barcode", "${digits}", {
            format: "CODE128",
            displayValue: false,
            height: 64,
            margin: 0
          });
        } else {
          document.getElementById("barcode").outerHTML =
            '<div style="text-align:center; opacity:.6; font-size:12px;">Не удалось загрузить генератор штрихкода</div>';
        }
      } catch (e) {
        document.getElementById("barcode").outerHTML =
          '<div style="text-align:center; opacity:.6; font-size:12px;">Ошибка генерации штрихкода</div>';
      }
      setTimeout(function () { window.focus(); window.print(); }, 250);
    })();
  </script>
</body>
</html>`;

    try {
      w.document.open();
      w.document.write(html);
      w.document.close();
    } catch (e) {
      // Fallback for environments that block document.write (some WebViews/Safari)
      const url = "data:text/html;charset=utf-8," + encodeURIComponent(html);
      w.location.href = url;
    }
  };

  const printLabel = () => {
    if (isMobile) {
      alert("Печать этикеток доступна только на ПК.");
      return;
    }

    const digits = normalizeCode(code);

    // Если кода нет — генерируем и печатаем его
    if (digits.length !== 4) {
      const random = String(Math.floor(1000 + Math.random() * 9000));
      setCode(random);
      openPrintWindow(random);
      return;
    }

    openPrintWindow(digits);
  };

  if (!isDesktop) {
    return (
      <div style={{ padding: 16, maxWidth: 560, margin: "0 auto" }}>
        <Banner
          header="Доступно только на ПК"
          subheader="Добавление модели и печать этикеток выполняются с компьютера. Открой Plato на ПК, чтобы продолжить."
        />
        <div style={{ marginTop: 16 }}>
          <Placeholder header="Что доступно с телефона">
            На мобильной версии — поиск, сканирование QR/штрихкода и работа сборщика.
          </Placeholder>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: 16,
        paddingBottom: 96,
        maxWidth: 1120,
        margin: "0 auto",
      }}
    >
      <div style={{ marginBottom: 14 }}>
        <Button mode="bezeled" onClick={() => nav("/home")}>
          ← Назад
        </Button>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.2fr 0.8fr",
          gap: 14,
          alignItems: "start",
        }}
      >
        {/* LEFT: Model + Location */}
        <div style={{ display: "grid", gap: 14 }}>
          <Section header="Модель">
            <List>
              <Input
                header="Бренд"
                placeholder="Например: MosSeller"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <Input
                header="Модель устройства"
                placeholder="Например: iPhone 15 Pro"
                value={deviceModel}
                onChange={(e) => setDeviceModel(e.target.value)}
              />

              <Input
                header="Тип / Серия чехла"
                placeholder="Например: MagSafe Clear"
                value={series}
                onChange={(e) => setSeries(e.target.value)}
              />
            </List>
          </Section>

          <Section header="Локация хранения">
            <List>
              <Input
                header="Ячейка"
                placeholder="Например: A-03"
                value={cell}
                onChange={(e) => setCell(e.target.value)}
              />

              <Input
                header="Стеллаж"
                placeholder="Например: Стеллаж 7 / R-07"
                value={rack}
                onChange={(e) => setRack(e.target.value)}
              />
            </List>
          </Section>
        </div>

        {/* RIGHT: Identification + Recent */}
        <div style={{ display: "grid", gap: 14 }}>
          <Section header="Идентификация и печать">
            <List>
              <Input
                header="Код (4 цифры)"
                placeholder="Авто или вручную"
                value={code}
                onChange={(e) => setCode(normalizeCode(e.target.value))}
                after={
                  <Button size="s" mode="bezeled" onClick={generateCode}>
                    Генерировать
                  </Button>
                }
              />
            </List>

            <div
              style={{
                marginTop: 8,
                fontSize: 12,
                opacity: 0.6,
                lineHeight: "16px",
              }}
            >
              Печать создаёт этикетку: 4 цифры + штрихкод CODE128. Если код пустой — будет сгенерирован.
            </div>
          </Section>

          <Section header="Последние созданные">
            <List>
              <div
                style={{
                  padding: 14,
                  borderRadius: 16,
                  background: "var(--tgui--secondary_bg_color, rgba(0,0,0,0.04))",
                  fontSize: 13,
                  lineHeight: "16px",
                  opacity: 0.75,
                }}
              >
                Здесь появится список последних добавленных моделей после подключения БД.
              </div>
            </List>
          </Section>
        </div>
      </div>

      {/* Desktop bottom actions */}
      <div
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          padding: 12,
          paddingBottom: "calc(12px + env(safe-area-inset-bottom))",
          background: "var(--tgui--bg_color, #fff)",
          borderTop: "1px solid rgba(0,0,0,0.06)",
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Button mode="bezeled" onClick={printLabel}>
              Печать этикетки
            </Button>
            <Button mode="filled">Сохранить модель</Button>
          </div>
        </div>
      </div>
    </div>
  );
}