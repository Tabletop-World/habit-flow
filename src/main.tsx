import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./style.scss";

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Could not find the app root element.");

createRoot(rootElement).render(<App />);
