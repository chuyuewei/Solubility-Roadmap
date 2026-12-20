import { StrictMode } from "react";

import { createRoot } from "react-dom/client";

import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";

import "@xyflow/react/dist/style.css";

import "./index.css";

import App from "./App";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Application root element #root was not found.");
}

const root = createRoot(rootElement);
const isDesignPreview =
  import.meta.env.DEV &&
  new URLSearchParams(window.location.search).get("design-system-preview") === "1";
const isNodePreview =
  import.meta.env.DEV &&
  new URLSearchParams(window.location.search).get("node-visual-preview") === "1";

if (isDesignPreview) {
  void import("@/components/ui/DesignSystemPreview").then(({ DesignSystemPreview }) => {
    root.render(
      <StrictMode>
        <DesignSystemPreview />
      </StrictMode>,
    );
  });
} else if (isNodePreview) {
  void import("@/components/nodes/NodeVisualPreview").then(({ NodeVisualPreview }) => {
    root.render(
      <StrictMode>
        <NodeVisualPreview />
      </StrictMode>,
    );
  });
} else {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
