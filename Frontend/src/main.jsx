import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { ClerkProvider } from "@clerk/react";
import "./index.css";
import App, { Session } from "./App.jsx";
import { demo, account } from "./lib/axios";

const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const demoToken = async () => account;
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      {demo ? (
        <Session getToken={demoToken} />
      ) : key ? (
        <ClerkProvider publishableKey={key}>
          <App />
        </ClerkProvider>
      ) : (
        <p role="alert" className="p-8">Set VITE_CLERK_PUBLISHABLE_KEY or start both apps with npm run demo.</p>
      )}
    </BrowserRouter>
  </StrictMode>,
);
