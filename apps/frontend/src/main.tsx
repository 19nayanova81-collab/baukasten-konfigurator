import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./App";

// Debug: check if we even get here
console.log("[main.tsx] Starting app...");

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("No #root element found");
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);