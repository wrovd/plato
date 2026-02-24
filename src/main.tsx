import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { AppRoot } from "@telegram-apps/telegram-ui";
import "@telegram-apps/telegram-ui/dist/styles.css";

import App from "./App";
import "./index.css";
import { initTelegram } from "./telegram";

initTelegram();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <BrowserRouter>
    <AppRoot appearance="auto">
      <App />
    </AppRoot>
  </BrowserRouter>
);
