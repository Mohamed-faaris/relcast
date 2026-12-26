import React from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  return (
    <main>
      <span className="eyebrow">RELCAST</span>
      <h1>Communication that leads to action.</h1>
      <p>The main application workspace is ready. Product features will be built here after the notification POC.</p>
      <a href="http://localhost:5173">Open notification POC</a>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);