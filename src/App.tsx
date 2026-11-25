import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
} from "react-router-dom";
import { Sparkles, X, Menu } from "lucide-react";
import Home from "./pages/Home";
const ExplorePhones=lazy(()=>import("./pages/ExplorePhones"));
const ComparePhones=lazy(()=>import("./pages/ComparePhones"));
const PhoneDetails=lazy(()=>import("./pages/PhoneDetails"));
const AIChat=lazy(()=>import("./pages/AIChat"));
const Dashboard=lazy(()=>import("./pages/Dashboard"));
const Documentation=lazy(()=>import("./pages/Documentation"));
import { initializeSession } from "./services/personal";
function Layout() {
  const [open, setOpen] = useState(false),
    [menu, setMenu] = useState(false);
  const location = useLocation(),
    dialog = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    void initializeSession();
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  useEffect(() => {
    if (open) dialog.current?.showModal();
    else if (dialog.current?.open) {
      dialog.current.close();
      trigger.current?.focus();
    }
  }, [open]);
  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <header className="site-header">
        <div className="shell nav-inner">
          <Link to="/" className="brand">
            <img src="/branding/logo.webp" alt="" />
            <span>
              CellSense<span className="brand-ai">AI</span>
            </span>
          </Link>
          <button
            className="mobile-menu"
            aria-label="Toggle navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <Menu />
          </button>
          <nav className={menu ? "nav-links expanded" : "nav-links"}>
            {[
              ["/", "Discover"],
              ["/explore", "Explore phones"],
              ["/compare", "Compare"],
              ["/dashboard", "My space"],
              ["/docs", "About"],
            ].map(([to, label]) => (
              <NavLink onClick={() => setMenu(false)} end key={to} to={to}>
                {label}
              </NavLink>
            ))}
          </nav>
          <button className="nav-ai" onClick={() => setOpen(true)}>
            <Sparkles size={16} /> Ask CellSense
          </button>
        </div>
      </header>
      <div id="content">
        <Suspense fallback={<div className="shell section-space">Loading…</div>}><Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<ExplorePhones />} />
          <Route path="/compare" element={<ComparePhones />} />
          <Route path="/phones/:id" element={<PhoneDetails />} />
          <Route
            path="/ai-chat"
            element={
              <div className="full-chat">
                <AIChat />
              </div>
            }
          />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/docs" element={<Documentation />} />
          <Route
            path="*"
            element={
              <main className="shell section-space">
                <h1>Page not found</h1>
                <Link to="/">Return home →</Link>
              </main>
            }
          />
        </Routes></Suspense>
      </div>
      <footer className="site-footer shell">
        <Link to="/" className="brand">
          CellSense<span className="brand-ai">AI</span>
        </Link>
        <p>A little intelligence. A better choice.</p>
        <Link to="/docs">Sources, privacy & methodology</Link>
      </footer>
      {location.pathname !== "/ai-chat" && (
        <button
          ref={trigger}
          onClick={() => setOpen(true)}
          className="assistant-launch"
          aria-label="Open AI assistant"
        >
          <Sparkles size={20} />
          <span>Need a hand?</span>
        </button>
      )}
      <dialog
        ref={dialog}
        className="assistant-dialog"
        onCancel={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialog.current) setOpen(false);
        }}
      >
        <div className="drawer-inner">
          <div className="drawer-top">
            <span>YOUR PHONE EXPERT</span>
            <button
              aria-label="Close AI assistant"
              onClick={() => setOpen(false)}
            >
              <X size={22} />
            </button>
          </div>
          {open && <Suspense fallback={<p className="p-5">Loading assistant…</p>}><AIChat /></Suspense>}
        </div>
      </dialog>
    </>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
