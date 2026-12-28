import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LazyMotion, MotionConfig, domMax } from "motion/react";
import { App } from "./app/App";
import { JourneyProvider } from "./app/store";
import "./ui/tokens.css";

const root = document.getElementById("root");
if (!root) throw new Error("Application root is missing.");

createRoot(root).render(
  <StrictMode>
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <JourneyProvider>
          <App />
        </JourneyProvider>
      </MotionConfig>
    </LazyMotion>
  </StrictMode>,
);
