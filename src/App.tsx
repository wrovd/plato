import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Routes, Route, Navigate, useNavigate, Link } from "react-router-dom";
import {
  Section,
  List,
  Cell,
  Banner,
  Button,
  FixedLayout,
  Placeholder,
  Input,
} from "@telegram-apps/telegram-ui";

import SearchPage from "./pages/SearchPage";
import CellsPage from "./pages/CellsPage";
import ItemsPage from "./pages/ItemsPage";
import BoxesPage from "./pages/BoxesPage";
import HistoryPage from "./pages/HistoryPage";
import StatsPage from "./pages/StatsPage";
import AdminPage from "./pages/AdminPage";
import PickerPage from "./pages/PickerPage";

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function HomePage() {
  const nav = useNavigate();
  const isMobile = isMobileDevice();

  // Responsive dashboard columns: 1 (tiny), 2 (mobile/tablet), 3 (small desktop), 4 (wide desktop)
  const [cols, setCols] = useState(2);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const compute = () => {
      const w = window.innerWidth;
      if (w < 420) return 1;
      if (w < 860) return 2;
      if (w < 1180) return 3;
      return 4;
    };
    const apply = () => setCols(compute());
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);

  const isDesktop = cols >= 3;

  const containerStyle: CSSProperties = {
    padding: isDesktop ? 28 : 16,
    paddingTop: isDesktop ? 26 : 16,
    // Bottom bar is mobile-only; keep extra padding only on mobile
    paddingBottom: isMobile ? 116 : 34,
  };

  const innerStyle: CSSProperties = {
    maxWidth: isDesktop ? 1200 : 960,
    margin: "0 auto",
  };

  // Telegram-style outline icons (currentColor stroke)
  const Icon = useMemo(() => {
    const base = (d: JSX.Element) => (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block" }}
      >
        {d}
      </svg>
    );

    const stroke = {
      stroke: "currentColor",
      strokeWidth: 1.75,
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const,
    };

    return {
      Search: () =>
        base(
          <>
            <circle cx="11" cy="11" r="6.5" {...stroke} />
            <path d="M16.4 16.4L20 20" {...stroke} />
          </>
        ),
      X: () =>
        base(
          <>
            <path d="M7 7l10 10" {...stroke} />
            <path d="M17 7L7 17" {...stroke} />
          </>
        ),
      Items: () =>
        base(
          <>
            <path d="M7 7.5h10" {...stroke} />
            <path d="M7 12h10" {...stroke} />
            <path d="M7 16.5h7" {...stroke} />
            <path d="M6 4.5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Z" {...stroke} />
          </>
        ),
      Cells: () =>
        base(
          <>
            <path d="M4.5 7.5h15" {...stroke} />
            <path d="M4.5 12h15" {...stroke} />
            <path d="M4.5 16.5h15" {...stroke} />
            <path d="M8 4.5v15" {...stroke} />
            <path d="M12 4.5v15" {...stroke} />
            <path d="M16 4.5v15" {...stroke} />
          </>
        ),
      Boxes: () =>
        base(
          <>
            <path d="M3.8 7.4 12 3l8.2 4.4" {...stroke} />
            <path d="M4 7.5v9.5L12 21l8-4v-9.5" {...stroke} />
            <path d="M12 3v18" {...stroke} />
            <path d="M7.2 9.2 12 11.7l4.8-2.5" {...stroke} />
          </>
        ),
      History: () =>
        base(
          <>
            <path d="M6.2 8.2a7 7 0 1 1-1 4.2" {...stroke} />
            <path d="M3.5 8.5h3.8V4.8" {...stroke} />
            <path d="M12 7.5v5l3 1.8" {...stroke} />
          </>
        ),
      Stats: () =>
        base(
          <>
            <path d="M5 19V11" {...stroke} />
            <path d="M10 19V6.5" {...stroke} />
            <path d="M15 19v-8" {...stroke} />
            <path d="M20 19V9" {...stroke} />
          </>
        ),
      Admin: () =>
        base(
          <>
            <path d="M12 3.5 19 7v5c0 5-3.3 8.3-7 9.8C8.3 20.3 5 17 5 12V7l7-3.5Z" {...stroke} />
            <path d="M9.3 12.2 11 14l3.7-4.2" {...stroke} />
          </>
        ),
      Picker: () =>
        base(
          <>
            <path d="M7 8.5h10" {...stroke} />
            <path d="M7 12h10" {...stroke} />
            <path d="M7 15.5h6" {...stroke} />
            <path d="M6 4.5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Z" {...stroke} />
            <path d="M16.5 15.5l1.3 1.3 2.7-2.7" {...stroke} />
          </>
        ),
      Print: () =>
        base(
          <>
            <path d="M7 8V4.8A1.8 1.8 0 0 1 8.8 3h6.4A1.8 1.8 0 0 1 17 4.8V8" {...stroke} />
            <path d="M7 16v3.2A1.8 1.8 0 0 0 8.8 21h6.4A1.8 1.8 0 0 0 17 19.2V16" {...stroke} />
            <path d="M6 9h12a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Z" {...stroke} />
            <path d="M8 13h.01" {...stroke} />
          </>
        ),
    };
  }, []);

  const tilesWrap: CSSProperties = {
    display: "grid",
    gridTemplateColumns: isDesktop
      ? "repeat(auto-fit, minmax(230px, 1fr))"
      : `repeat(${cols}, minmax(0, 1fr))`,
    gap: isDesktop ? 16 : 12,
    marginTop: 14,
  };

  const tileBtn: CSSProperties = {
    width: "100%",
    justifyContent: "flex-start",
    textAlign: "left",
    padding: isDesktop ? "20px 20px" : "14px 14px",
    borderRadius: 20,
    minHeight: isDesktop ? 84 : 72,
  };

  const tileContent: CSSProperties = {
    display: "flex",
    gap: 14,
    alignItems: "center",
    width: "100%",
  };

  const tileText: CSSProperties = {
    display: "grid",
    gap: 4,
    minWidth: 0,
  };

  const tileTitle: CSSProperties = {
    fontWeight: 800,
    lineHeight: "20px",
    fontSize: 15,
    letterSpacing: "-0.01em",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  };

  const tileSub: CSSProperties = {
    opacity: 0.62,
    fontSize: 12.5,
    lineHeight: "16px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  };

  const Tile = (p: {
    title: string;
    sub: string;
    icon: JSX.Element;
    to?: string;
    disabled?: boolean;
    onClick?: () => void;
  }) => (
    <Button
      mode="bezeled"
      size="l"
      style={tileBtn}
      disabled={p.disabled}
      onClick={() => {
        if (p.disabled) return;
        if (p.onClick) return p.onClick();
        if (p.to) nav(p.to);
      }}
    >
      <div style={tileContent}>
        <div
          style={{
            width: isDesktop ? 40 : 38,
            height: isDesktop ? 40 : 38,
            borderRadius: 14,
            display: "grid",
            placeItems: "center",
            background: "var(--tgui--secondary_bg_color, rgba(0,0,0,0.04))",
            border: "1px solid rgba(0,0,0,0.06)",
            opacity: p.disabled ? 0.5 : 0.95,
            flex: "0 0 auto",
          }}
        >
          {p.icon}
        </div>
        <div style={tileText}>
          <div style={tileTitle}>{p.title}</div>
          <div style={tileSub}>{p.sub}</div>
        </div>
      </div>
    </Button>
  );

  return (
    <>
      <div style={containerStyle}>
        <div style={innerStyle}>
          <div style={{ marginBottom: 18 }}>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div>
                <div
                  style={{
                    fontWeight: 900,
                    fontSize: 26,
                    lineHeight: "30px",
                    letterSpacing: "-0.02em",
                  }}
                >
                  Plato
                </div>
                <div style={{ opacity: 0.62, fontSize: 13, lineHeight: "16px" }}>
                  Поиск и учёт хранения: ячейка · стеллаж · штрих/QR
                </div>
              </div>

              {isDesktop && (
                <Button
                  size="s"
                  mode="gray"
                  disabled
                  style={{
                    borderRadius: 999,
                    padding: "0 12px",
                    height: 32,
                    display: "inline-flex",
                    alignItems: "center",
                    opacity: 0.9,
                  }}
                >
                  Dashboard
                </Button>
              )}
            </div>
          </div>
          {isMobile && (
            <div style={{ marginBottom: 12 }}>
              <Banner
                header="Ограничение мобильной версии"
                subheader="Печать QR/штрих‑этикеток доступна только на ПК. Остальные функции работают."
              />
            </div>
          )}

          {/* Search (hero) */}
          <Section header="Поиск">
            <div style={{ display: "grid", gap: 10 }}>
              <List>
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      nav(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
                    }
                  }}
                  placeholder="Код, модель, ячейка или стеллаж"
                  before={
                    <span style={{ display: "inline-flex", opacity: 0.7 }}>
                      <Icon.Search />
                    </span>
                  }
                  after={
                    <div
                      style={{
                        display: "inline-flex",
                        gap: 8,
                        alignItems: "center",
                      }}
                    >
                      {searchQuery.trim().length > 0 && (
                        <Button
                          size="s"
                          mode="bezeled"
                          onClick={() => setSearchQuery("")}
                          style={{
                            borderRadius: 10,
                            padding: isDesktop ? "0 10px" : "0 8px",
                            height: 36,
                            display: "inline-flex",
                            alignItems: "center",
                          }}
                        >
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            <Icon.X />
                            {isDesktop && "Очистить"}
                          </span>
                        </Button>
                      )}

                      <Button
                        size="s"
                        mode="filled"
                        style={{
                          borderRadius: 12,
                          padding: "0 14px",
                          height: 36,
                          display: "inline-flex",
                          alignItems: "center",
                        }}
                        onClick={() => {
                          const q = searchQuery.trim();
                          nav(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
                        }}
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 8,
                            lineHeight: "20px",
                          }}
                        >
                          <Icon.Search />
                          <span style={{ lineHeight: "20px", paddingTop: 1 }}>Найти</span>
                        </span>
                      </Button>
                    </div>
                  }
                />
              </List>

              {isDesktop && (
                <div style={{ opacity: 0.6, fontSize: 13, lineHeight: "16px" }}>
                  Enter — выполнить поиск. Быстрые действия справа.
                </div>
              )}
            </div>
          </Section>

          {/* Dashboard */}
          {isDesktop ? (
            <div
              style={{
                marginTop: 16,
                display: "grid",
                gridTemplateColumns: "1.3fr 0.7fr",
                gap: 18,
                alignItems: "start",
              }}
            >
              {/* LEFT: sections/tiles */}
              <div style={{ display: "grid", gap: 16 }}>
                <Section header="Разделы">
                  <div style={tilesWrap}>
                    <Tile
                      title="Поиск"
                      sub="Глобальный поиск по складу"
                      icon={<Icon.Search />}
                      to="/search"
                    />
                    <Tile
                      title="Товары"
                      sub="Добавление модели (ПК)"
                      icon={<Icon.Items />}
                      to="/items"
                    />
                    <Tile
                      title="Ячейки"
                      sub="Коды ячеек и зоны"
                      icon={<Icon.Cells />}
                      to="/cells"
                    />
                    <Tile
                      title="Коробки"
                      sub="Коды коробок и место"
                      icon={<Icon.Boxes />}
                      to="/boxes"
                    />
                    <Tile
                      title="Сборщик"
                      sub="Режим сборки"
                      icon={<Icon.Picker />}
                      to="/picker"
                    />
                    <Tile
                      title="История"
                      sub="Последние действия"
                      icon={<Icon.History />}
                      to="/history"
                    />
                    <Tile
                      title="Статистика"
                      sub="Метрики использования"
                      icon={<Icon.Stats />}
                      to="/stats"
                    />
                    <Tile
                      title="Админка"
                      sub="Регистрации и роли"
                      icon={<Icon.Admin />}
                      to="/admin"
                    />
                  </div>
                </Section>
              </div>

              {/* RIGHT: quick actions + placeholders */}
              <div style={{ display: "grid", gap: 16 }}>
                <Section header="Быстрые действия">
                  <div style={{ display: "grid", gap: 10 }}>
                    <Button
                      mode="filled"
                      size="l"
                      onClick={() => nav("/search")}
                      style={{
                        borderRadius: 16,
                        justifyContent: "flex-start",
                        textAlign: "left",
                        padding: "16px 16px",
                      }}
                    >
                      <div
                        style={{ display: "flex", alignItems: "center", gap: 10 }}
                      >
                        <Icon.Search />
                        <div style={{ display: "grid", gap: 2 }}>
                          <div style={{ fontWeight: 700, lineHeight: "20px" }}>
                            Открыть поиск
                          </div>
                          <div
                            style={{
                              opacity: 0.65,
                              fontSize: 13,
                              lineHeight: "16px",
                            }}
                          >
                            Код · название · ячейка · стеллаж
                          </div>
                        </div>
                      </div>
                    </Button>

                    <Button
                      mode="bezeled"
                      size="l"
                      onClick={() => nav("/picker")}
                      style={{
                        borderRadius: 16,
                        justifyContent: "flex-start",
                        textAlign: "left",
                        padding: "16px 16px",
                      }}
                    >
                      <div
                        style={{ display: "flex", alignItems: "center", gap: 10 }}
                      >
                        <Icon.Picker />
                        <div style={{ display: "grid", gap: 2 }}>
                          <div style={{ fontWeight: 700, lineHeight: "20px" }}>
                            Режим сборщика
                          </div>
                          <div
                            style={{
                              opacity: 0.65,
                              fontSize: 13,
                              lineHeight: "16px",
                            }}
                          >
                            Быстрые операции
                          </div>
                        </div>
                      </div>
                    </Button>

                    <Button
                      mode="bezeled"
                      size="l"
                      onClick={() => nav("/items")}
                      style={{
                        borderRadius: 16,
                        justifyContent: "flex-start",
                        textAlign: "left",
                        padding: "16px 16px",
                      }}
                    >
                      <div
                        style={{ display: "flex", alignItems: "center", gap: 10 }}
                      >
                        <Icon.Print />
                        <div style={{ display: "grid", gap: 2 }}>
                          <div style={{ fontWeight: 700, lineHeight: "20px" }}>
                            Печать этикетки
                          </div>
                          <div
                            style={{
                              opacity: 0.65,
                              fontSize: 13,
                              lineHeight: "16px",
                            }}
                          >
                            4 цифры + штрихкод
                          </div>
                        </div>
                      </div>
                    </Button>
                  </div>
                </Section>

                <Section header="Системное">
                  <div
                    style={{
                      padding: 12,
                      borderRadius: 18,
                      background: "var(--tgui--secondary_bg_color, rgba(0,0,0,0.04))",
                      border: "1px solid rgba(0,0,0,0.06)",
                    }}
                  >
                    <List>
                      <Cell subtitle="После подключения БД появятся последние операции">
                        Последние действия
                      </Cell>
                      <Cell subtitle="Будут метрики по поиску/сканам/успехам">
                        Статистика
                      </Cell>
                    </List>
                  </div>
                </Section>
              </div>
            </div>
          ) : (
            <>
              <Section header="Основное">
                <div style={tilesWrap}>
                  <Tile
                    title="Поиск"
                    sub="Найти товар/коробку/ячейку"
                    icon={<Icon.Search />}
                    to="/search"
                  />
                  <Tile
                    title="Товары"
                    sub="Код 4 цифры + QR"
                    icon={<Icon.Items />}
                    to="/items"
                  />
                  <Tile
                    title="Ячейки"
                    sub="Код ячейки и зона"
                    icon={<Icon.Cells />}
                    to="/cells"
                  />
                  <Tile
                    title="Коробки"
                    sub="Коды коробок и место"
                    icon={<Icon.Boxes />}
                    to="/boxes"
                  />
                  <Tile
                    title="Сборщик"
                    sub="Операции сборки"
                    icon={<Icon.Picker />}
                    to="/picker"
                  />
                </div>
              </Section>

              <Section header="Контроль">
                <div style={tilesWrap}>
                  <Tile
                    title="История"
                    sub="Последние действия"
                    icon={<Icon.History />}
                    to="/history"
                  />
                  <Tile
                    title="Статистика"
                    sub="Успешные сканы/поиски"
                    icon={<Icon.Stats />}
                    to="/stats"
                  />
                  <Tile
                    title="Админка"
                    sub="Регистрации и роли"
                    icon={<Icon.Admin />}
                    to="/admin"
                  />
                </div>
              </Section>
            </>
          )}
        </div>
      </div>

      {isMobile && (
        <FixedLayout
          vertical="bottom"
          style={{
            padding: 12,
            paddingBottom: "calc(12px + env(safe-area-inset-bottom))",
          }}
        >
          <div style={{ maxWidth: isDesktop ? 1120 : 960, margin: "0 auto" }}>
            <div
              style={{
                display: "flex",
                gap: 10,
              }}
            >
              <Button
                stretched
                size="l"
                mode="filled"
                onClick={() => {
                  // TODO: открыть сканер QR
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 4h6v6H4z" />
                    <path d="M14 4h6v6h-6z" />
                    <path d="M4 14h6v6H4z" />
                    <path d="M14 14h2v2h-2z" />
                    <path d="M18 14h2v6h-6v-2" />
                  </svg>
                  QR‑код
                </div>
              </Button>

              <Button
                stretched
                size="l"
                mode="gray"
                onClick={() => {
                  // TODO: открыть сканер штрихкода
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 6v12" />
                    <path d="M7 6v12" />
                    <path d="M10 6v12" />
                    <path d="M14 6v12" />
                    <path d="M17 6v12" />
                    <path d="M20 6v12" />
                  </svg>
                  Штрихкод
                </div>
              </Button>
            </div>
          </div>
        </FixedLayout>
      )}
    </>
  );
}

function LoginPage() {
  return (
    <div style={{ padding: 16, maxWidth: 560, margin: "0 auto" }}>
      <Placeholder header="Вход в Plato">
        Вход доступен только активированным аккаунтам.
      </Placeholder>

      <Section header="Данные">
        <List>
          <Input header="Логин" placeholder="Телефон или username" />
          <Input header="Пароль" type="password" />
        </List>
      </Section>

      <div style={{ marginTop: 16 }}>
        <Button stretched mode="filled">
          Войти
        </Button>

        <Link to="/register" style={{ textDecoration: "none" }}>
          <Button stretched mode="bezeled" style={{ marginTop: 8 }}>
            Регистрация
          </Button>
        </Link>
      </div>
    </div>
  );
}

function RegisterPage() {
  return (
    <div style={{ padding: 16, maxWidth: 560, margin: "0 auto" }}>
      <div style={{ marginBottom: 12 }}>
        <Banner
          header="Регистрация с одобрением"
          subheader="После отправки заявки администратор должен подтвердить аккаунт."
        />
      </div>

      <Section header="Заявка">
        <List>
          <Input header="Имя" />
          <Input header="Телефон / username" />
          <Input header="Пароль" type="password" />
        </List>
      </Section>

      <div style={{ marginTop: 16 }}>
        <Button stretched mode="filled">
          Отправить заявку
        </Button>

        <Link to="/login" style={{ textDecoration: "none" }}>
          <Button stretched mode="bezeled" style={{ marginTop: 8 }}>
            Назад к входу
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/home" element={<HomePage />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/cells" element={<CellsPage />} />
      <Route path="/items" element={<ItemsPage />} />
      <Route path="/boxes" element={<BoxesPage />} />
      <Route path="/history" element={<HistoryPage />} />
      <Route path="/stats" element={<StatsPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/picker" element={<PickerPage />} />

      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}