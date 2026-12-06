import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";
import "./tokens.css";
import "./studio.css";
import "./workbench.css";
import "./signature.css";
class Boundary extends React.Component<
  React.PropsWithChildren,
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="panel">
        <h1>Reload your saved workspace · أعد تحميل مساحة العمل</h1>
        <p>
          Your recorded actions are stored on the server. · إجراءاتك المسجلة
          محفوظة على الخادم.
        </p>
        <button onClick={() => location.reload()}>
          Reload · إعادة التحميل
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}
createRoot(document.getElementById("root")!).render(
  <Boundary>
    <App />
  </Boundary>,
);
