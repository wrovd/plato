import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Section, List, Cell, Button, Banner } from "@telegram-apps/telegram-ui";

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export default function SearchPage() {
  const nav = useNavigate();
  const [params] = useSearchParams();

  const initialQuery = params.get("q") || "";
  const [query, setQuery] = useState(initialQuery);

  // Responsive: 1 (tiny), 2 (mobile/tablet), 3 (desktop tiles)
  const [cols, setCols] = useState(2);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    brand: "",
    deviceModel: "",
    number: "",
    rack: "",
    cell: "",
    series: "",
    createdBy: "",
  });

  const hasFilters =
    Object.values(filters).some((v) => v.trim().length > 0);

  const resetFilters = () =>
    setFilters({
      brand: "",
      deviceModel: "",
      number: "",
      rack: "",
      cell: "",
      series: "",
      createdBy: "",
    });

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const compute = () => {
      const w = window.innerWidth;
      if (w < 420) return 1;
      if (w < 860) return 2;
      return 3;
    };
    const apply = () => setCols(compute());
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);

  const isMobile = isMobileDevice();
  const isDesktop = cols >= 3;

  const Icon = useMemo(() => {
    const stroke = {
      stroke: "currentColor",
      strokeWidth: 1.8,
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const,
    };

    const base = (d: JSX.Element, size = 20) => (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ display: "block" }}
      >
        {d}
      </svg>
    );

    return {
      Search: () =>
        base(
          <>
            <circle cx="11" cy="11" r="6.5" {...stroke} />
            <path d="M16.4 16.4L20 20" {...stroke} />
          </>
        ),
      Spark: () =>
        base(
          <>
            <path d="M12 2l1.2 4.4L18 8l-4.8 1.6L12 14l-1.2-4.4L6 8l4.8-1.6L12 2Z" {...stroke} />
            <path d="M19 13l.7 2.6L22 16l-2.3.8L19 19l-.7-2.2L16 16l2.3-.4L19 13Z" {...stroke} />
          </>,
          22
        ),
      X: () =>
        base(
          <>
            <path d="M7 7l10 10" {...stroke} />
            <path d="M17 7L7 17" {...stroke} />
          </>,
          18
        ),
      ArrowLeft: () =>
        base(
          <>
            <path d="M14 6l-6 6 6 6" {...stroke} />
          </>,
          18
        ),
      Filter: () =>
        base(
          <>
            <path d="M4 6h16" {...stroke} />
            <path d="M7 12h10" {...stroke} />
            <path d="M10 18h4" {...stroke} />
          </>,
          18
        ),
      Tag: () =>
        base(
          <>
            <path d="M20 13l-7 7-10-10V3h7l10 10Z" {...stroke} />
            <path d="M7.5 7.5h.01" {...stroke} />
          </>,
          18
        ),
    };
  }, []);

  const hasQuery = query.trim().length > 0;

  const goSearch = () => {
    const q = query.trim();
    // Навигация через query param — дальше подключим Google Sheets и реальные результаты.
    nav(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  const clear = () => setQuery("");

  const containerMaxWidth = isDesktop ? 1120 : 960;

  const hintCard = (
    <div
      style={{
        marginTop: 8,
        padding: 14,
        borderRadius: 16,
        background: "var(--tgui--secondary_bg_color, rgba(0,0,0,0.04))",
        display: "flex",
        gap: 12,
        alignItems: "flex-start",
      }}
    >
      <div style={{ opacity: 0.85, marginTop: 1 }}>
        <Icon.Spark />
      </div>
      <div style={{ display: "grid", gap: 6 }}>
        <div style={{ fontWeight: 600, lineHeight: "20px" }}>Введите запрос</div>
        <div style={{ opacity: 0.72, fontSize: 13, lineHeight: "16px" }}>
          Примеры: <b>1234</b>, <b>MagSafe</b>, <b>A-03</b>, <b>R-07</b>
        </div>
        <div style={{ opacity: 0.6, fontSize: 12, lineHeight: "16px" }}>
          Поиск покажет место хранения: <b>ячейка</b> и <b>стеллаж</b>.
        </div>
      </div>
    </div>
  );

  const resultsList = (
    <Section header="Результаты">
      {hasQuery ? (
        <List>
          <Cell subtitle="Локация: Ячейка A-03 · Стеллаж 7">Пример: MosSeller MagSafe Clear</Cell>
          <Cell subtitle="Локация: Ячейка B-11 · Стеллаж 2">Пример: Carbon Case</Cell>
        </List>
      ) : (
        hintCard
      )}
    </Section>
  );

  const searchHero = (
    <Section header="Глобальный поиск">
      <div
        style={{
          display: "grid",
          gap: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 14px",
            borderRadius: 16,
            background: "var(--tgui--secondary_bg_color, rgba(0,0,0,0.04))",
          }}
        >
          <div style={{ opacity: 0.7 }}>
            <Icon.Search />
          </div>

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") goSearch();
            }}
            placeholder="Код, наименование или позиция"
            autoFocus={!isMobile}
            style={{
              flex: 1,
              border: "none",
              outline: "none",
              background: "transparent",
              fontSize: 16,
              lineHeight: "20px",
            }}
          />

          {hasQuery && (
            <Button
              size="s"
              mode="bezeled"
              onClick={clear}
              style={{ borderRadius: 10, padding: isDesktop ? "6px 10px" : "6px 8px" }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Icon.X />
                {isDesktop && "Очистить"}
              </span>
            </Button>
          )}

          <div style={{ display: "flex", gap: 8 }}>
            <Button
              size="s"
              mode="filled"
              onClick={goSearch}
              style={{ borderRadius: 10, padding: "6px 12px" }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <Icon.Search />
                Найти
              </span>
            </Button>

            <Button
              size="s"
              mode="bezeled"
              onClick={() => setFiltersOpen(true)}
              style={{ borderRadius: 10, padding: "6px 10px" }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <Icon.Filter />
                {isDesktop && "Фильтр"}
              </span>
            </Button>
          </div>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <div style={{ opacity: 0.65, fontSize: 13, lineHeight: "16px" }}>
            Поддержка: код (4 цифры), наименование, ячейка, стеллаж.
          </div>

          {hasFilters && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                opacity: 0.75,
                fontSize: 12,
                lineHeight: "16px",
              }}
            >
              <Icon.Tag />
              <span>
                Активные фильтры:{" "}
                {Object.entries(filters)
                  .filter(([, v]) => v.trim().length > 0)
                  .map(([k, v]) => {
                    const label =
                      k === "brand"
                        ? "бренд"
                        : k === "deviceModel"
                        ? "модель"
                        : k === "number"
                        ? "номер"
                        : k === "rack"
                        ? "стеллаж"
                        : k === "cell"
                        ? "ячейка"
                        : k === "series"
                        ? "серия"
                        : "пользователь";
                    return `${label}: ${v.trim()}`;
                  })
                  .join(" · ")}
              </span>
            </div>
          )}
        </div>
      </div>
    </Section>
  );

  const rightPanel = (
    <div style={{ display: "grid", gap: 14 }}>
      <Section header="Подсказки">
        <List>
          <Cell subtitle="Например: 1234 (можно как фильтр)">Номер</Cell>
          <Cell subtitle="Например: A-03 (можно как фильтр)">Ячейка</Cell>
          <Cell subtitle="Например: R-07 (можно как фильтр)">Стеллаж</Cell>
          <Cell subtitle="Например: MagSafe, MosSeller (или в фильтрах)">Текст / бренд</Cell>
        </List>
      </Section>

      <Section header="Быстрые запросы">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: 10,
          }}
        >
          {["A-01", "A-03", "B-11", "R-07", "1234", "MagSafe"].map((v) => (
            <Button
              key={v}
              mode="bezeled"
              size="l"
              onClick={() => {
                setQuery(v);
                nav(`/search?q=${encodeURIComponent(v)}`);
              }}
              style={{
                width: "100%",
                justifyContent: "flex-start",
                textAlign: "left",
                padding: "12px 12px",
                borderRadius: 16,
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                <Icon.Search />
                <span style={{ fontWeight: 600 }}>{v}</span>
              </span>
            </Button>
          ))}
        </div>
      </Section>

      {isMobile && (
        <Banner
          header="Совет"
          subheader="Для быстрого поиска используй код (4 цифры), ячейку или стеллаж. Можно нажимать на быстрые запросы ниже."
        />
      )}
    </div>
  );

  return (
    <>
      <div
        style={{
          padding: 16,
          paddingBottom: 24,
          maxWidth: containerMaxWidth,
          margin: "0 auto",
        }}
      >
        {/* Top nav */}
        <div style={{ marginBottom: 12 }}>
          <Button mode="bezeled" onClick={() => nav("/home")}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Icon.ArrowLeft /> Назад
            </span>
          </Button>
        </div>

        {searchHero}

        {isDesktop ? (
          <div
            style={{
              marginTop: 14,
              display: "grid",
              gridTemplateColumns: "1.2fr 0.8fr",
              gap: 14,
              alignItems: "start",
            }}
          >
            <div style={{ display: "grid", gap: 14 }}>{resultsList}</div>
            {rightPanel}
          </div>
        ) : (
          <div style={{ marginTop: 14, display: "grid", gap: 14 }}>
            {resultsList}
            {rightPanel}
          </div>
        )}

        {filtersOpen && (
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setFiltersOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.35)",
              display: "grid",
              placeItems: isDesktop ? "center" : "end",
              padding: 12,
              zIndex: 999,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                maxWidth: isDesktop ? 560 : containerMaxWidth,
                borderRadius: isDesktop ? 18 : 22,
                background: "var(--tgui--bg_color, #fff)",
                border: "1px solid rgba(0,0,0,0.08)",
                boxShadow: "0 18px 60px rgba(0,0,0,0.25)",
                padding: 14,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                  <Icon.Filter />
                  <div style={{ fontWeight: 700 }}>Фильтры</div>
                </div>

                <Button
                  size="s"
                  mode="bezeled"
                  onClick={() => setFiltersOpen(false)}
                  style={{ borderRadius: 10, padding: "6px 10px" }}
                >
                  Закрыть
                </Button>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isDesktop ? "1fr 1fr" : "1fr",
                  gap: 10,
                }}
              >
                {[
                  { key: "deviceModel", label: "Модель", ph: "Напр: iPhone 15 Pro" },
                  { key: "brand", label: "Бренд", ph: "Напр: MosSeller" },
                  { key: "number", label: "Номер (4 цифры)", ph: "Напр: 1234" },
                  { key: "series", label: "Серия / тип", ph: "Напр: MagSafe Clear" },
                  { key: "cell", label: "Ячейка", ph: "Напр: A-03" },
                  { key: "rack", label: "Стеллаж", ph: "Напр: R-07" },
                  { key: "createdBy", label: "Пользователь", ph: "Напр: ivanov" },
                ].map((f) => (
                  <div
                    key={f.key}
                    style={{
                      padding: "10px 12px",
                      borderRadius: 16,
                      background: "var(--tgui--secondary_bg_color, rgba(0,0,0,0.04))",
                      display: "grid",
                      gap: 6,
                    }}
                  >
                    <div style={{ fontSize: 12, opacity: 0.7, fontWeight: 600 }}>
                      {f.label}
                    </div>
                    <input
                      value={(filters as any)[f.key]}
                      onChange={(e) => {
                        const v =
                          f.key === "number"
                            ? e.target.value.replace(/\D/g, "").slice(0, 4)
                            : e.target.value;
                        setFilters((prev) => ({ ...prev, [f.key]: v }));
                      }}
                      placeholder={f.ph}
                      style={{
                        border: "none",
                        outline: "none",
                        background: "transparent",
                        fontSize: 15,
                        lineHeight: "20px",
                      }}
                    />
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 12, display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <Button mode="bezeled" onClick={resetFilters}>
                  Сбросить
                </Button>
                <Button
                  mode="filled"
                  onClick={() => {
                    // Пока только UI: применяем фильтры и закрываем попап.
                    setFiltersOpen(false);
                  }}
                >
                  Применить
                </Button>
              </div>

              {!isDesktop && (
                <div style={{ marginTop: 10, opacity: 0.6, fontSize: 12, lineHeight: "16px" }}>
                  Подсказка: фильтры работают вместе с запросом. Например: <b>MagSafe</b> + бренд <b>MosSeller</b>.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}