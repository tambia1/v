import ReactDOM from "react-dom/client";

import { App } from "./App";
import { Offline } from "./services/Offline";

import "./main.css";
import "./stylex.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(<App />);

window.addEventListener("load", Offline.register);
