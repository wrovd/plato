import { useMemo, useState } from "react";
import {
  Section,
  List,
  Cell,
  Badge,
  Button,
  Banner,
  Input,
} from "@telegram-apps/telegram-ui";

type HistoryType = "all" | "add" | "pick" | "print";

type HistoryItem = {
  id: number;
  type: "add" | "pick" | "print";
  title: string;
  subtitle: string;
  user: string;
  time: string;
};

const mockHistory: HistoryItem[] = [
  {
    id: 1,
    type: "add",
    title: "Добавлен товар",
    subtitle: "Samsung S23 Clear · Стеллаж B1 · Ячейка 04",
    user: "Александр",
    time: "Сегодня, 14:32",
  },
  {
    id: 2,
    type: "pick",
    title: "Собрана позиция",
    subtitle: "iPhone 14 Silicone · Стеллаж A2 · Ячейка 11",
    user: "Иван",
    time: "Сегодня, 13:10",
  },
  {
    id: 3,
    type: "print",
    title: "Напечатана этикетка",
    subtitle: "Код 4821 · Штрихкод создан",
    user: "Александр",
    time: "Вчера, 18:45",
  },
];

export default function HistoryPage() {
  const [filter, setFilter] = useState<HistoryType>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return mockHistory.filter((item) => {
      const matchesType = filter === "all" ? true : item.type === filter;
      const matchesSearch =
        search.trim().length === 0
          ? true
          : item.subtitle.toLowerCase().includes(search.toLowerCase());
      return matchesType && matchesSearch;
    });
  }, [filter, search]);

  return (
    <div style={{ padding: 16, maxWidth: 960, margin: "0 auto" }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 800, fontSize: 22 }}>История действий</div>
        <div style={{ opacity: 0.6, fontSize: 14 }}>
          Все операции пользователей системы
        </div>
      </div>

      <Section header="Поиск">
        <Input
          placeholder="Поиск по модели, стеллажу или коду"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Section>

      <Section header="Фильтр">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button
            size="s"
            mode={filter === "all" ? "filled" : "bezeled"}
            onClick={() => setFilter("all")}
          >
            Все
          </Button>
          <Button
            size="s"
            mode={filter === "add" ? "filled" : "bezeled"}
            onClick={() => setFilter("add")}
          >
            Добавление
          </Button>
          <Button
            size="s"
            mode={filter === "pick" ? "filled" : "bezeled"}
            onClick={() => setFilter("pick")}
          >
            Сборка
          </Button>
          <Button
            size="s"
            mode={filter === "print" ? "filled" : "bezeled"}
            onClick={() => setFilter("print")}
          >
            Печать
          </Button>
        </div>
      </Section>

      <Section
        header={`Операции (${filtered.length})`}
        footer="В будущем здесь будет подключение к базе данных."
      >
        {filtered.length === 0 ? (
          <Banner
            header="Ничего не найдено"
            subheader="Попробуйте изменить фильтр или поисковый запрос."
          />
        ) : (
          <List>
            {filtered.map((item) => (
              <Cell
                key={item.id}
                subtitle={
                  <div style={{ display: "grid", gap: 2 }}>
                    <div style={{ opacity: 0.75 }}>{item.subtitle}</div>
                    <div style={{ fontSize: 12, opacity: 0.5 }}>
                      {item.user} · {item.time}
                    </div>
                  </div>
                }
                after={
                  item.type === "add" ? (
                    <Badge type="dot" />
                  ) : item.type === "pick" ? (
                    <Badge type="number">✓</Badge>
                  ) : (
                    <Badge type="dot" />
                  )
                }
              >
                {item.title}
              </Cell>
            ))}
          </List>
        )}
      </Section>
    </div>
  );
}