import { useState } from "react";
import {
  BookOpen, BarChart2, ClipboardList, Home, LogOut, Menu, X,
  CheckCircle, XCircle, ChevronRight, ArrowRight, Star, Upload,
  Users, FileText, Settings, Bell, TrendingUp, Target, Flame,
  Award, ChevronDown, Eye, EyeOff, Search, Filter, Clock,
  Play, Lock, Zap
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend
} from "recharts";

// ─── Types ────────────────────────────────────────────────────────────────────
type Page =
  | "home" | "pricing" | "login" | "signup"
  | "dashboard" | "practice" | "question" | "pyq"
  | "mocktest" | "analytics" | "profile" | "admin";

interface User {
  name: string;
  email: string;
  phone: string;
  plan: "Free Trial" | "Standard" | "Premium";
  joinedAt: string;
}

interface StoredAccount {
  name: string;
  email: string;
  phone: string;
  password: string;
  plan: "Free Trial" | "Standard" | "Premium";
  joinedAt: string;
}

// ─── Auth Utilities ───────────────────────────────────────────────────────────
const ACCOUNTS_KEY = "neet_accounts";
const SESSION_KEY = "neet_session";

function getAccounts(): StoredAccount[] {
  try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "[]"); }
  catch { return []; }
}
function saveAccount(acc: StoredAccount) {
  const accounts = getAccounts();
  accounts.push(acc);
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}
function findAccount(email: string): StoredAccount | null {
  return getAccounts().find(a => a.email.toLowerCase() === email.toLowerCase()) ?? null;
}
function getSession(): User | null {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); }
  catch { return null; }
}
function saveSession(user: User) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}
function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}
function validateEmail(email: string): string {
  if (!email.trim()) return "Email is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email address";
  return "";
}
function validatePassword(password: string, isSignup = false): string {
  if (!password) return "Password is required";
  if (isSignup && password.length < 8) return "Password must be at least 8 characters";
  return "";
}

// ─── Field Error ──────────────────────────────────────────────────────────────
function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><XCircle size={12} />{msg}</p>;
}

// ─── Google Sign-In SVG ───────────────────────────────────────────────────────
function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48">
      <path fill="#4285F4" d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z"/>
      <path fill="#34A853" d="M6.3 14.7l7 5.1C15.1 17 19.3 14 24 14c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2c-7.6 0-14.1 4.5-17.7 10.7-.4.6-.7 1.3-1 2z"/>
      <path fill="#FBBC05" d="M24 46c5.5 0 10.5-1.8 14.4-4.9l-6.7-5.5C29.6 37.4 26.9 38 24 38c-6.1 0-11.2-3.8-13.4-9.1l-7 5.4C7.7 41.8 15.3 46 24 46z"/>
      <path fill="#EA4335" d="M44.5 20H24v8.5h11.8c-.9 2.6-2.6 4.8-4.9 6.3l6.7 5.5C41.7 36.9 45 30.9 45 24c0-1.3-.2-2.7-.5-4z"/>
    </svg>
  );
}

// ─── Google Sign-In Modal ─────────────────────────────────────────────────────
function GoogleSignInModal({
  onClose,
  onSuccess,
  mode,
}: {
  onClose: () => void;
  onSuccess: (user: User) => void;
  mode: "login" | "signup";
}) {
  const [step, setStep] = useState<"email" | "name">("email");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [emailErr, setEmailErr] = useState("");
  const [nameErr, setNameErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEmailNext = () => {
    const err = validateEmail(email);
    if (err) { setEmailErr(err); return; }
    setEmailErr("");
    const existing = findAccount(email);
    if (existing) {
      setLoading(true);
      setTimeout(() => {
        const user: User = { name: existing.name, email: existing.email, phone: existing.phone, plan: existing.plan, joinedAt: existing.joinedAt };
        saveSession(user);
        onSuccess(user);
      }, 700);
    } else {
      setStep("name");
    }
  };

  const handleCreate = () => {
    if (!name.trim()) { setNameErr("Please enter your name"); return; }
    setNameErr("");
    setLoading(true);
    setTimeout(() => {
      const acc: StoredAccount = {
        name: name.trim(), email, phone: "",
        password: "",
        plan: "Free Trial",
        joinedAt: new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
      };
      saveAccount(acc);
      const user: User = { name: acc.name, email: acc.email, phone: acc.phone, plan: acc.plan, joinedAt: acc.joinedAt };
      saveSession(user);
      onSuccess(user);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8 flex flex-col items-center">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors">
          <X size={18} />
        </button>
        <div className="flex items-center gap-2 mb-2">
          <GoogleIcon />
          <span className="text-base font-semibold text-slate-700">Sign in with Google</span>
        </div>
        <p className="text-xs text-slate-400 mb-6 text-center">Continue to <span className="font-semibold text-slate-600">Errortrack</span></p>

        {loading ? (
          <div className="flex flex-col items-center gap-3 py-6">
            <svg className="animate-spin h-8 w-8 text-blue-600" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
            <p className="text-sm text-slate-500">{step === "name" ? "Creating account…" : "Signing you in…"}</p>
          </div>
        ) : step === "email" ? (
          <>
            <div className="w-full mb-4">
              <label className="text-xs font-semibold text-slate-500 block mb-1.5">Google Email</label>
              <input
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setEmailErr(""); }}
                onKeyDown={e => e.key === "Enter" && handleEmailNext()}
                className={`w-full border rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${emailErr ? "border-red-400" : "border-slate-200"}`}
                placeholder="yourname@gmail.com"
                autoFocus
              />
              <FieldError msg={emailErr} />
            </div>
            <button
              onClick={handleEmailNext}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl py-2.5 text-sm transition-colors"
            >
              Next
            </button>
            <p className="text-xs text-slate-400 mt-4 text-center">
              {mode === "login"
                ? "If no account exists, one will be created for you."
                : "We'll create your account automatically."}
            </p>
          </>
        ) : (
          <>
            <div className="w-full mb-1">
              <p className="text-xs text-slate-500 mb-3 text-center">No account found for <span className="font-semibold text-slate-700">{email}</span>. Tell us your name to get started.</p>
              <label className="text-xs font-semibold text-slate-500 block mb-1.5">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={e => { setName(e.target.value); setNameErr(""); }}
                onKeyDown={e => e.key === "Enter" && handleCreate()}
                className={`w-full border rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${nameErr ? "border-red-400" : "border-slate-200"}`}
                placeholder="Rahul Gupta"
                autoFocus
              />
              <FieldError msg={nameErr} />
            </div>
            <button
              onClick={handleCreate}
              className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl py-2.5 text-sm transition-colors"
            >
              Create Account &amp; Continue
            </button>
            <button onClick={() => setStep("email")} className="mt-2 text-xs text-slate-400 hover:text-slate-600">← Use different email</button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Shared Components ────────────────────────────────────────────────────────
function Btn({
  children, variant = "primary", size = "md", onClick, className = "", type = "button",
}: {
  children: React.ReactNode;
  variant?: "primary" | "outline" | "ghost" | "green" | "danger";
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit";
}) {
  const base = "inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-150 cursor-pointer select-none";
  const sizes = { sm: "px-3 py-1.5 text-sm", md: "px-5 py-2.5 text-sm", lg: "px-7 py-3.5 text-base" };
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow-md active:scale-95",
    outline: "border border-blue-600 text-blue-600 hover:bg-blue-50 active:scale-95",
    ghost: "text-slate-600 hover:bg-slate-100 active:scale-95",
    green: "bg-green-600 text-white hover:bg-green-700 shadow-sm hover:shadow-md active:scale-95",
    danger: "bg-red-600 text-white hover:bg-red-700 active:scale-95",
  };
  return (
    <button type={type} onClick={onClick} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-100 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

function Badge({ children, color = "blue", className = "" }: { children: React.ReactNode; color?: "blue" | "green" | "amber" | "purple" | "red"; className?: string }) {
  const colors = {
    blue: "bg-blue-100 text-blue-700",
    green: "bg-green-100 text-green-700",
    amber: "bg-amber-100 text-amber-700",
    purple: "bg-purple-100 text-purple-700",
    red: "bg-red-100 text-red-700",
  };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${colors[color]} ${className}`}>{children}</span>;
}

// ─── Public Navbar ─────────────────────────────────────────────────────────────
function PublicNav({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <button onClick={() => onNavigate("home")} className="flex items-center gap-2 cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <BookOpen size={16} className="text-white" />
          </div>
          <span className="font-bold text-lg text-slate-900" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Error<span className="text-blue-600">track</span>
          </span>
        </button>
        <div className="hidden md:flex items-center gap-6">
          <button onClick={() => onNavigate("pricing")} className="text-sm text-slate-600 hover:text-blue-600 font-medium transition-colors">Pricing</button>
          <button onClick={() => onNavigate("login")} className="text-sm text-slate-600 hover:text-blue-600 font-medium transition-colors">Login</button>
          <Btn size="sm" onClick={() => onNavigate("signup")}>Get Started Free</Btn>
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 flex flex-col gap-3">
          <button onClick={() => { onNavigate("pricing"); setOpen(false); }} className="text-sm font-medium text-slate-700 text-left py-1">Pricing</button>
          <button onClick={() => { onNavigate("login"); setOpen(false); }} className="text-sm font-medium text-slate-700 text-left py-1">Login</button>
          <Btn size="sm" onClick={() => { onNavigate("signup"); setOpen(false); }}>Get Started Free</Btn>
        </div>
      )}
    </nav>
  );
}

// ─── App Navbar ────────────────────────────────────────────────────────────────
function AppNav({ current, onNavigate, onLogout }: {
  current: Page;
  onNavigate: (p: Page) => void;
  onLogout: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const user = getSession();
  const displayName = user?.name?.split(" ")[0] ?? "User";
  const initials = user?.name ? user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "U";
  const links: { label: string; page: Page; icon: React.ReactNode }[] = [
    { label: "Dashboard", page: "dashboard", icon: <Home size={16} /> },
    { label: "Practice", page: "practice", icon: <BookOpen size={16} /> },
    { label: "PYQs", page: "pyq", icon: <ClipboardList size={16} /> },
    { label: "Mock Tests", page: "mocktest", icon: <FileText size={16} /> },
    { label: "Analytics", page: "analytics", icon: <BarChart2 size={16} /> },
  ];
  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <button onClick={() => onNavigate("dashboard")} className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <BookOpen size={16} className="text-white" />
            </div>
            <span className="font-bold text-base text-slate-900 hidden sm:block" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Error<span className="text-blue-600">track</span>
            </span>
          </button>
          <div className="hidden lg:flex items-center gap-1">
            {links.map(l => (
              <button
                key={l.page}
                onClick={() => onNavigate(l.page)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  current === l.page ? "bg-blue-50 text-blue-600" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {l.icon}{l.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors relative">
            <Bell size={18} />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-600" />
          </button>
          <div className="relative hidden lg:block">
            <button
              onClick={() => setProfileOpen(o => !o)}
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-sm font-bold">{initials}</div>
              <span className="text-sm font-semibold text-slate-700">{displayName}</span>
              <ChevronDown size={14} className={`text-slate-400 transition-transform ${profileOpen ? "rotate-180" : ""}`} />
            </button>
            {profileOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-sm shrink-0">{initials}</div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{user?.name ?? "User"}</p>
                      <p className="text-xs text-slate-400 truncate">{user?.email ?? ""}</p>
                    </div>
                  </div>
                  <div className="px-4 py-2 border-b border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">Current Plan</span>
                      <Badge color={user?.plan === "Premium" ? "green" : "blue"}>{user?.plan ?? "Free Trial"}</Badge>
                    </div>
                  </div>
                  <div className="py-1.5">
                    {[
                      { label: "My Profile", icon: <Users size={14} />, page: "profile" as Page },
                      { label: "Analytics", icon: <BarChart2 size={14} />, page: "analytics" as Page },
                      { label: "Upgrade Plan", icon: <TrendingUp size={14} />, page: "pricing" as Page, green: true },
                      { label: "Admin Panel", icon: <Settings size={14} />, page: "admin" as Page, purple: true },
                    ].map(item => (
                      <button
                        key={item.label}
                        onClick={() => { onNavigate(item.page); setProfileOpen(false); }}
                        className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-slate-50 ${
                          item.green ? "text-green-600" : item.purple ? "text-purple-600" : "text-slate-700"
                        }`}
                      >
                        {item.icon}{item.label}
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-slate-100 py-1.5">
                    <button
                      onClick={() => { onLogout(); setProfileOpen(false); onNavigate("home"); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={14} /> Logout
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
          <button className="lg:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-3 flex flex-col gap-1">
          <div className="flex items-center gap-3 px-3 py-3 mb-1 bg-slate-50 rounded-xl">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-sm">{initials}</div>
            <div>
              <p className="text-sm font-bold text-slate-900">{user?.name ?? "User"}</p>
              <p className="text-xs text-slate-400">{user?.plan ?? "Free Trial"} Plan</p>
            </div>
          </div>
          {links.map(l => (
            <button
              key={l.page}
              onClick={() => { onNavigate(l.page); setMobileOpen(false); }}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                current === l.page ? "bg-blue-50 text-blue-600" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {l.icon}{l.label}
            </button>
          ))}
          <button onClick={() => { onNavigate("profile"); setMobileOpen(false); }} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50">
            <Users size={16} /> My Profile
          </button>
          <button onClick={() => { onNavigate("admin"); setMobileOpen(false); }} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-purple-600 hover:bg-purple-50">
            <Settings size={16} /> Admin Panel
          </button>
          <div className="border-t border-slate-100 mt-1 pt-1">
            <button onClick={() => { onLogout(); setMobileOpen(false); onNavigate("home"); }} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 w-full">
              <LogOut size={15} /> Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

// ─── Footer ────────────────────────────────────────────────────────────────────
function Footer({ onNavigate }: { onNavigate: (p: Page) => void }) {
  return (
    <footer className="bg-slate-900 text-slate-400 mt-20">
      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 sm:grid-cols-4 gap-8">
        <div className="sm:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
              <BookOpen size={14} className="text-white" />
            </div>
            <span className="font-bold text-white" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Errortrack</span>
          </div>
          <p className="text-sm leading-relaxed max-w-xs">India's simplest NEET preparation platform. Practice smarter, score higher.</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">Platform</p>
          <div className="flex flex-col gap-2 text-sm">
            <button onClick={() => onNavigate("pricing")} className="text-left hover:text-white transition-colors">Pricing</button>
            <button onClick={() => onNavigate("practice")} className="text-left hover:text-white transition-colors">Practice</button>
            <button onClick={() => onNavigate("mocktest")} className="text-left hover:text-white transition-colors">Mock Tests</button>
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">Company</p>
          <div className="flex flex-col gap-2 text-sm">
            <a href="#" className="hover:text-white transition-colors">About</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-800 px-6 py-4 text-center text-xs">
        © 2025 Errortrack. All rights reserved.
      </div>
    </footer>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE 1 — HOME
// ═══════════════════════════════════════════════════════════════════════════════
function HomePage({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const features = [
    { icon: <BookOpen size={22} className="text-blue-600" />, title: "Chapter-wise Practice", desc: "Organized MCQs by subject and chapter for targeted preparation." },
    { icon: <ClipboardList size={22} className="text-green-600" />, title: "PYQ Practice", desc: "500+ authentic previous year questions from NEET 2019–2025." },
    { icon: <FileText size={22} className="text-purple-600" />, title: "Mock Tests", desc: "Full-length and subject-specific tests with NEET exam pattern." },
    { icon: <BarChart2 size={22} className="text-amber-500" />, title: "Performance Tracking", desc: "Track accuracy, identify weak chapters, and improve daily." },
  ];
  const stats = [
    { val: "10,000+", label: "Questions" },
    { val: "500+", label: "PYQs" },
    { val: "50+", label: "Mock Tests" },
  ];
  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <PublicNav onNavigate={onNavigate} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#dbeafe_0%,_transparent_60%)]" />
        <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
          <Badge color="blue" className="mb-5">India's #1 NEET Gujarati Practice Platform</Badge>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight mb-5">
            Practice Daily.<br />
            <span className="text-blue-600">Improve Your NEET Score.</span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-500 max-w-2xl mx-auto mb-8 leading-relaxed">
            Chapter-wise MCQs, Previous Year Questions and Mock Tests in one place.
            Built for serious NEET aspirants.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Btn size="lg" onClick={() => onNavigate("signup")}>
              Start Free Trial <ArrowRight size={18} />
            </Btn>
            <Btn size="lg" variant="outline" onClick={() => onNavigate("pricing")}>
              View Plans
            </Btn>
          </div>
          {/* Stats */}
          <div className="mt-14 flex flex-col sm:flex-row gap-6 justify-center">
            {stats.map(s => (
              <div key={s.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm px-8 py-5 text-center">
                <p className="text-3xl font-extrabold text-blue-600">{s.val}</p>
                <p className="text-sm text-slate-500 font-medium mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <p className="text-blue-600 text-sm font-semibold uppercase tracking-widest mb-2">Everything You Need</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Built for NEET Preparation</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map(f => (
            <Card key={f.title} className="p-6 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center mb-4">{f.icon}</div>
              <h3 className="font-bold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Simple, Affordable Plans</h2>
          <p className="text-slate-500">Start free. Upgrade when you're ready.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-5 justify-center max-w-3xl mx-auto">
          {[
            { name: "Free Trial", price: "₹0", sub: "3 days", color: "border-slate-200" },
            { name: "Standard", price: "₹149", sub: "/month", color: "border-blue-200" },
            { name: "Premium", price: "₹399", sub: "/month", color: "border-green-400", highlight: true },
          ].map(p => (
            <div
              key={p.name}
              className={`flex-1 rounded-2xl border-2 p-6 text-center ${p.color} ${p.highlight ? "bg-gradient-to-b from-green-50 to-white shadow-md" : "bg-white"}`}
            >
              {p.highlight && <Badge color="green" className="mb-2">Most Popular</Badge>}
              <p className="font-bold text-slate-900 mt-2">{p.name}</p>
              <p className="text-3xl font-extrabold text-slate-900 mt-2">{p.price}<span className="text-sm font-normal text-slate-500">{p.sub}</span></p>
              <Btn size="sm" variant={p.highlight ? "green" : "outline"} className="mt-4 w-full" onClick={() => onNavigate("pricing")}>
                Get Started
              </Btn>
            </div>
          ))}
        </div>
        <div className="text-center mt-6">
          <button onClick={() => onNavigate("pricing")} className="text-blue-600 text-sm font-semibold hover:underline">
            See full plan details →
          </button>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-6 mb-20">
        <div className="max-w-4xl mx-auto rounded-3xl bg-gradient-to-r from-blue-600 to-blue-700 p-12 text-center text-white">
          <h2 className="text-3xl font-extrabold mb-3">Ready to crack NEET?</h2>
          <p className="text-blue-100 mb-7 text-lg">Join thousands of students already preparing smarter.</p>
          <Btn size="lg" onClick={() => onNavigate("signup")} className="bg-white !text-blue-700 hover:bg-blue-50 shadow-lg">
            Start Free Trial — No Credit Card Required
          </Btn>
        </div>
      </section>

      <Footer onNavigate={onNavigate} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE 2 — PRICING
// ═══════════════════════════════════════════════════════════════════════════════
function PricingPage({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const plans = [
    {
      name: "Free Trial", price: "₹0", period: "3 days", color: "border-slate-200", highlight: false,
      features: ["3 Days Full Access", "50 Sample Questions", "2 Mock Tests", "Basic Progress View", "Email Support"],
      disabled: [false, false, false, false, false],
    },
    {
      name: "Standard", price: "₹149", period: "/month", color: "border-blue-300", highlight: false,
      features: ["Unlimited MCQs", "All Chapter Practice", "PYQ Practice (500+ Q)", "Basic Analytics", "Email Support"],
      disabled: [],
    },
    {
      name: "Premium", price: "₹399", period: "/month", color: "border-green-400", highlight: true,
      features: ["Everything in Standard", "Unlimited Mock Tests", "Detailed Analytics", "Weak Chapter Tracking", "Priority Support"],
      disabled: [],
    },
  ];
  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <PublicNav onNavigate={onNavigate} />
      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <Badge color="blue" className="mb-4">Pricing</Badge>
          <h1 className="text-4xl font-extrabold text-slate-900 mb-3">Choose Your Plan</h1>
          <p className="text-slate-500 text-lg">Start free. No credit card required. Upgrade anytime.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border-2 p-7 relative flex flex-col ${plan.color} ${
                plan.highlight
                  ? "bg-gradient-to-b from-green-50 via-white to-white shadow-xl scale-[1.03]"
                  : "bg-white shadow-sm"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <Badge color="green">Most Popular</Badge>
                </div>
              )}
              <p className="text-lg font-bold text-slate-900 mb-1">{plan.name}</p>
              <div className="flex items-end gap-1 mb-1">
                <span className="text-4xl font-extrabold text-slate-900">{plan.price}</span>
                <span className="text-slate-500 text-sm mb-1">{plan.period}</span>
              </div>
              <div className="border-t border-slate-100 my-5" />
              <ul className="flex flex-col gap-3 flex-1 mb-7">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-slate-700">
                    <CheckCircle size={15} className={plan.highlight ? "text-green-500" : "text-blue-500"} />
                    {f}
                  </li>
                ))}
              </ul>
              <Btn
                variant={plan.highlight ? "green" : plan.name === "Free Trial" ? "outline" : "primary"}
                className="w-full"
                onClick={() => onNavigate("signup")}
              >
                {plan.name === "Free Trial" ? "Start Free Trial" : `Get ${plan.name}`}
              </Btn>
            </div>
          ))}
        </div>
        <p className="text-center text-slate-400 text-sm mt-8">All prices include GST. Cancel anytime.</p>
      </div>
      <Footer onNavigate={onNavigate} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE 3 — LOGIN
// ═══════════════════════════════════════════════════════════════════════════════
function LoginPage({ onNavigate, onLogin }: { onNavigate: (p: Page) => void; onLogin: (u: User) => void }) {
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    const emailErr = validateEmail(email);
    if (emailErr) errs.email = emailErr;
    if (!password) errs.password = "Password is required";
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    setTimeout(() => {
      const account = findAccount(email);
      if (!account) {
        setErrors({ general: "No account found with this email. Please sign up." });
        setLoading(false);
        return;
      }
      if (account.password !== password) {
        setErrors({ general: "Incorrect password. Please try again." });
        setLoading(false);
        return;
      }
      const user: User = { name: account.name, email: account.email, phone: account.phone, plan: account.plan, joinedAt: account.joinedAt };
      saveSession(user);
      onLogin(user);
      setSuccess(true);
      setTimeout(() => onNavigate("dashboard"), 600);
    }, 800);
  };

  const handleGoogleSuccess = (user: User) => {
    onLogin(user);
    setGoogleOpen(false);
    onNavigate("dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex flex-col" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {googleOpen && <GoogleSignInModal mode="login" onClose={() => setGoogleOpen(false)} onSuccess={handleGoogleSuccess} />}
      <PublicNav onNavigate={onNavigate} />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md p-8 shadow-lg">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto mb-4">
              <BookOpen size={22} className="text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Welcome back</h1>
            <p className="text-slate-500 text-sm mt-1">Log in to continue your NEET preparation</p>
          </div>

          <button
            type="button"
            onClick={() => setGoogleOpen(true)}
            className="w-full flex items-center justify-center gap-3 border border-slate-200 rounded-xl py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100 transition-colors mb-4 shadow-sm"
          >
            <GoogleIcon /> Continue with Google
          </button>
          <div className="relative flex items-center gap-3 mb-5">
            <div className="flex-1 border-t border-slate-100" />
            <span className="text-xs text-slate-400 font-medium">or sign in with email</span>
            <div className="flex-1 border-t border-slate-100" />
          </div>

          {errors.general && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-sm text-red-600">
              <XCircle size={15} className="shrink-0" />{errors.general}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 flex items-center gap-2 text-sm text-green-700">
              <CheckCircle size={15} className="shrink-0" />Login successful! Redirecting…
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setErrors(v => ({ ...v, email: undefined, general: undefined })); }}
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.email ? "border-red-400 focus:ring-red-400" : "border-slate-200 focus:border-blue-500"}`}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
                <FieldError msg={errors.email} />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={show ? "text" : "password"}
                    value={password}
                    onChange={e => { setPassword(e.target.value); setErrors(v => ({ ...v, password: undefined, general: undefined })); }}
                    className={`w-full border rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all pr-10 ${errors.password ? "border-red-400 focus:ring-red-400" : "border-slate-200 focus:border-blue-500"}`}
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <FieldError msg={errors.password} />
              </div>
            </div>
            <div className="text-right mt-2 mb-5">
              <button type="button" className="text-xs text-blue-600 font-semibold hover:underline">Forgot Password?</button>
            </div>
            <Btn type="submit" className="w-full" size="lg">
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
                  Logging in…
                </span>
              ) : "Login"}
            </Btn>
          </form>

          <p className="text-center text-sm text-slate-500 mt-5">
            Don't have an account?{" "}
            <button onClick={() => onNavigate("signup")} className="text-blue-600 font-semibold hover:underline">Create Account</button>
          </p>
        </Card>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE 4 — SIGNUP
// ═══════════════════════════════════════════════════════════════════════════════
function SignupPage({ onNavigate, onLogin }: { onNavigate: (p: Page) => void; onLogin: (u: User) => void }) {
  const [show, setShow] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; phone?: string; password?: string; general?: string }>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const clearErr = (field: keyof typeof errors) => setErrors(v => ({ ...v, [field]: undefined, general: undefined }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!name.trim()) errs.name = "Full name is required";
    const emailErr = validateEmail(email);
    if (emailErr) errs.email = emailErr;
    if (phone.trim() && !/^[0-9+\s\-]{10,15}$/.test(phone.replace(/\s/g, ""))) errs.phone = "Enter a valid mobile number";
    const passErr = validatePassword(password, true);
    if (passErr) errs.password = passErr;
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    setTimeout(() => {
      if (findAccount(email)) {
        setErrors({ general: "An account with this email already exists. Please log in." });
        setLoading(false);
        return;
      }
      const acc: StoredAccount = {
        name: name.trim(), email, phone,
        password,
        plan: "Free Trial",
        joinedAt: new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
      };
      saveAccount(acc);
      const user: User = { name: acc.name, email: acc.email, phone: acc.phone, plan: acc.plan, joinedAt: acc.joinedAt };
      saveSession(user);
      onLogin(user);
      setSuccess(true);
      setTimeout(() => onNavigate("dashboard"), 700);
    }, 900);
  };

  const [googleOpen, setGoogleOpen] = useState(false);
  const handleGoogleSuccess = (user: User) => { onLogin(user); setGoogleOpen(false); onNavigate("dashboard"); };

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 8 ? 2 : /[A-Z]/.test(password) && /[0-9]/.test(password) ? 4 : 3;
  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"];
  const strengthColor = ["", "bg-red-400", "bg-amber-400", "bg-blue-400", "bg-green-500"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex flex-col" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {googleOpen && <GoogleSignInModal mode="signup" onClose={() => setGoogleOpen(false)} onSuccess={handleGoogleSuccess} />}
      <PublicNav onNavigate={onNavigate} />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md p-8 shadow-lg">
          <div className="text-center mb-7">
            <div className="w-12 h-12 rounded-2xl bg-green-600 flex items-center justify-center mx-auto mb-4">
              <Zap size={22} className="text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Create your account</h1>
            <div className="mt-2 inline-flex items-center gap-1.5 bg-green-50 border border-green-200 rounded-full px-3 py-1">
              <CheckCircle size={13} className="text-green-600" />
              <span className="text-xs font-semibold text-green-700">Get 3 Days Free Trial</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setGoogleOpen(true)}
            className="w-full flex items-center justify-center gap-3 border border-slate-200 rounded-xl py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100 transition-colors mb-4 shadow-sm"
          >
            <GoogleIcon /> Sign up with Google
          </button>
          <div className="relative flex items-center gap-3 mb-5">
            <div className="flex-1 border-t border-slate-100" />
            <span className="text-xs text-slate-400 font-medium">or fill in details</span>
            <div className="flex-1 border-t border-slate-100" />
          </div>

          {errors.general && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-sm text-red-600">
              <XCircle size={15} className="shrink-0" />{errors.general}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 flex items-center gap-2 text-sm text-green-700">
              <CheckCircle size={15} className="shrink-0" />Account created! Redirecting to dashboard…
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => { setName(e.target.value); clearErr("name"); }}
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.name ? "border-red-400" : "border-slate-200 focus:border-blue-500"}`}
                  placeholder="Rahul Gupta"
                  autoComplete="name"
                />
                <FieldError msg={errors.name} />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); clearErr("email"); }}
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.email ? "border-red-400" : "border-slate-200 focus:border-blue-500"}`}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
                <FieldError msg={errors.email} />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">
                  Mobile Number <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => { setPhone(e.target.value); clearErr("phone"); }}
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.phone ? "border-red-400" : "border-slate-200 focus:border-blue-500"}`}
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                />
                <FieldError msg={errors.phone} />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={show ? "text" : "password"}
                    value={password}
                    onChange={e => { setPassword(e.target.value); clearErr("password"); }}
                    className={`w-full border rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all pr-10 ${errors.password ? "border-red-400" : "border-slate-200 focus:border-blue-500"}`}
                    placeholder="Min. 8 characters"
                    autoComplete="new-password"
                  />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {password.length > 0 && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strength ? strengthColor[strength] : "bg-slate-200"}`} />
                      ))}
                    </div>
                    <p className={`text-xs font-semibold ${strength <= 1 ? "text-red-500" : strength === 2 ? "text-amber-500" : strength === 3 ? "text-blue-500" : "text-green-600"}`}>
                      {strengthLabel[strength]}
                    </p>
                  </div>
                )}
                <FieldError msg={errors.password} />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3">
              By creating an account you agree to our{" "}
              <a href="#" className="text-blue-600 hover:underline">Terms</a> and{" "}
              <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a>.
            </p>
            <Btn variant="green" type="submit" className="w-full mt-5" size="lg">
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
                  Creating account…
                </span>
              ) : "Create Account — Free for 3 Days"}
            </Btn>
          </form>

          <p className="text-center text-sm text-slate-500 mt-4">
            Already have an account?{" "}
            <button onClick={() => onNavigate("login")} className="text-blue-600 font-semibold hover:underline">Login</button>
          </p>
        </Card>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE 5 — DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════
function DashboardPage({ onNavigate, user, onLogout }: { onNavigate: (p: Page) => void; user: User | null; onLogout: () => void }) {
  const cards = [
    { icon: <FileText size={20} className="text-blue-600" />, label: "Questions Solved", val: "1,248", sub: "+48 today", bg: "bg-blue-50" },
    { icon: <Target size={20} className="text-green-600" />, label: "Accuracy", val: "72.4%", sub: "+3.1% this week", bg: "bg-green-50" },
    { icon: <Flame size={20} className="text-orange-500" />, label: "Study Streak", val: "12 Days", sub: "Keep it up!", bg: "bg-orange-50" },
    { icon: <Award size={20} className="text-purple-600" />, label: "Best Mock Score", val: "580/720", sub: "Biology Test", bg: "bg-purple-50" },
  ];
  const recent = [
    { subject: "Physics", chapter: "Laws of Motion", q: 30, score: "23/30", time: "2 hrs ago" },
    { subject: "Chemistry", chapter: "Chemical Bonding", q: 25, score: "19/25", time: "Yesterday" },
    { subject: "Biology", chapter: "Cell Biology", q: 40, score: "34/40", time: "2 days ago" },
    { subject: "Physics", chapter: "Electrostatics", q: 20, score: "14/20", time: "3 days ago" },
  ];
  const subjectColors: Record<string, "blue" | "amber" | "green"> = { Physics: "blue", Chemistry: "amber", Biology: "green" };
  return (
    <div className="min-h-screen bg-slate-50" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <AppNav current="dashboard" onNavigate={onNavigate} onLogout={onLogout} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-7 gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Good morning, {user?.name?.split(" ")[0] ?? "there"} 👋</h1>
            <p className="text-slate-500 text-sm mt-0.5">NEET 2026 — 147 days remaining</p>
          </div>
          <div className="flex gap-3">
            <Btn size="sm" variant="outline" onClick={() => onNavigate("practice")}>Continue Practice</Btn>
            <Btn size="sm" onClick={() => onNavigate("mocktest")}>Start Mock Test</Btn>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
          {cards.map(c => (
            <Card key={c.label} className="p-5">
              <div className={`w-9 h-9 rounded-xl ${c.bg} flex items-center justify-center mb-3`}>{c.icon}</div>
              <p className="text-2xl font-extrabold text-slate-900">{c.val}</p>
              <p className="text-xs text-slate-500 mt-0.5">{c.label}</p>
              <p className="text-xs text-green-600 font-semibold mt-1">{c.sub}</p>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-900">Recent Practice</h2>
              <button onClick={() => onNavigate("practice")} className="text-xs text-blue-600 font-semibold hover:underline">View All</button>
            </div>
            <div className="flex flex-col gap-3">
              {recent.map((r, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-blue-50 transition-colors cursor-pointer" onClick={() => onNavigate("practice")}>
                  <Badge color={subjectColors[r.subject] ?? "blue"}>{r.subject}</Badge>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{r.chapter}</p>
                    <p className="text-xs text-slate-400">{r.q} Questions · {r.time}</p>
                  </div>
                  <span className="text-sm font-bold text-green-600 shrink-0">{r.score}</span>
                </div>
              ))}
            </div>
          </Card>
          <div className="flex flex-col gap-4">
            <Card className="p-5">
              <h2 className="font-bold text-slate-900 mb-4">Quick Actions</h2>
              <div className="flex flex-col gap-2">
                {[
                  { label: "Chapter Practice", page: "practice" as Page, icon: <BookOpen size={15} />, color: "text-blue-600" },
                  { label: "PYQ Practice", page: "pyq" as Page, icon: <ClipboardList size={15} />, color: "text-green-600" },
                  { label: "Full Syllabus Test", page: "mocktest" as Page, icon: <FileText size={15} />, color: "text-purple-600" },
                  { label: "View Analytics", page: "analytics" as Page, icon: <BarChart2 size={15} />, color: "text-amber-600" },
                ].map(a => (
                  <button key={a.label} onClick={() => onNavigate(a.page)} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 transition-colors text-sm font-semibold ${a.color}`}>
                    {a.icon}{a.label}<ChevronRight size={14} className="ml-auto text-slate-300" />
                  </button>
                ))}
              </div>
            </Card>
            <Card className="p-5 bg-gradient-to-br from-blue-600 to-blue-700 border-0">
              <p className="text-white font-bold text-sm mb-1">Upgrade to Premium</p>
              <p className="text-blue-200 text-xs mb-4">Unlock unlimited mock tests & detailed analytics.</p>
              <Btn size="sm" onClick={() => onNavigate("pricing")} className="bg-white !text-blue-700 hover:bg-blue-50 w-full">
                Upgrade Now
              </Btn>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE 6 — PRACTICE
// ═══════════════════════════════════════════════════════════════════════════════
function PracticePage({ onNavigate, onLogout }: { onNavigate: (p: Page) => void; onLogout: () => void }) {
  const [subject, setSubject] = useState("Physics");
  const subjects = ["Physics", "Chemistry", "Botany", "Zoology"];
  const chapters: Record<string, { name: string; total: number; done: number }[]> = {
    Physics: [
      { name: "Laws of Motion", total: 120, done: 89 },
      { name: "Work, Energy & Power", total: 95, done: 62 },
      { name: "Electrostatics", total: 140, done: 34 },
      { name: "Current Electricity", total: 110, done: 0 },
      { name: "Optics", total: 130, done: 78 },
      { name: "Modern Physics", total: 85, done: 22 },
    ],
    Chemistry: [
      { name: "Chemical Bonding", total: 115, done: 95 },
      { name: "Equilibrium", total: 100, done: 45 },
      { name: "Organic Chemistry Basics", total: 160, done: 12 },
      { name: "Electrochemistry", total: 90, done: 0 },
      { name: "p-Block Elements", total: 75, done: 60 },
    ],
    Botany: [
      { name: "Cell Biology", total: 130, done: 100 },
      { name: "Plant Physiology", total: 110, done: 55 },
      { name: "Genetics & Evolution", total: 145, done: 30 },
      { name: "Ecology", total: 95, done: 10 },
    ],
    Zoology: [
      { name: "Human Physiology", total: 155, done: 80 },
      { name: "Animal Kingdom", total: 105, done: 65 },
      { name: "Biotechnology", total: 85, done: 0 },
      { name: "Human Health & Disease", total: 90, done: 45 },
    ],
  };
  return (
    <div className="min-h-screen bg-slate-50" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <AppNav current="practice" onNavigate={onNavigate} onLogout={onLogout} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex gap-6">
        <div className="w-48 shrink-0 hidden md:block">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3 px-3">Subjects</p>
          <div className="flex flex-col gap-1">
            {subjects.map(s => (
              <button
                key={s}
                onClick={() => setSubject(s)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  subject === s ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-white hover:text-slate-900"
                }`}
              >
                <BookOpen size={14} />{s}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">{subject}</h1>
              <p className="text-sm text-slate-500">{chapters[subject].length} chapters · Select to practice</p>
            </div>
            <div className="md:hidden">
              <select value={subject} onChange={e => setSubject(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold bg-white">
                {subjects.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {chapters[subject].map(c => {
              const pct = Math.round((c.done / c.total) * 100);
              return (
                <Card key={c.name} className="p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-bold text-slate-900 text-sm leading-snug">{c.name}</h3>
                    {c.done === 0 ? <Badge color="amber">New</Badge> : pct >= 70 ? <Badge color="green">Strong</Badge> : <Badge color="blue">In Progress</Badge>}
                  </div>
                  <p className="text-xs text-slate-500 mb-3">{c.total} Questions · {c.done} solved</p>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 mb-4">
                    <div className="h-1.5 rounded-full bg-blue-500 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <Btn size="sm" variant={c.done === 0 ? "primary" : "outline"} className="w-full" onClick={() => onNavigate("question")}>
                    {c.done === 0 ? "Start Practice" : "Continue"} <ChevronRight size={14} />
                  </Btn>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE 7 — QUESTION
// ═══════════════════════════════════════════════════════════════════════════════
function QuestionPage({ onNavigate, onLogout }: { onNavigate: (p: Page) => void; onLogout: () => void }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [current, setCurrent] = useState(1);
  const total = 30;
  const correct = 1;
  const question = {
    text: "A body of mass 5 kg is moving with a velocity of 10 m/s. What is the force required to stop it in 2 seconds?",
    options: ["20 N", "25 N", "30 N", "50 N"],
    answer: 1,
    explanation: "Using Newton's second law, F = ma. Here a = Δv/t = (0 - 10)/2 = -5 m/s². So F = 5 × 5 = 25 N. The force required to stop the body is 25 N.",
  };
  const handleSubmit = () => { if (selected !== null) setSubmitted(true); };
  const handleNext = () => { setSelected(null); setSubmitted(false); setCurrent(c => Math.min(c + 1, total)); };
  return (
    <div className="min-h-screen bg-slate-50" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <AppNav current="practice" onNavigate={onNavigate} onLogout={onLogout} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Physics · Laws of Motion</p>
            <p className="text-sm font-bold text-slate-700">Question {current} of {total}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Score: <strong className="text-green-600">{current - 1}/{current - 1}</strong></span>
            <button onClick={() => onNavigate("practice")} className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1"><X size={13} /> Exit</button>
          </div>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2 mb-6">
          <div className="h-2 rounded-full bg-blue-600 transition-all duration-500" style={{ width: `${(current / total) * 100}%` }} />
        </div>
        <Card className="p-6 mb-4">
          <p className="text-slate-900 font-semibold leading-relaxed mb-6 text-base">{question.text}</p>
          <div className="flex flex-col gap-3">
            {question.options.map((opt, i) => {
              let cls = "border-slate-200 text-slate-700 hover:border-blue-400 hover:bg-blue-50";
              if (submitted) {
                if (i === correct) cls = "border-green-500 bg-green-50 text-green-800";
                else if (i === selected && i !== correct) cls = "border-red-400 bg-red-50 text-red-700";
                else cls = "border-slate-100 text-slate-400";
              } else if (selected === i) {
                cls = "border-blue-500 bg-blue-50 text-blue-800";
              }
              return (
                <button
                  key={opt}
                  disabled={submitted}
                  onClick={() => setSelected(i)}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 text-sm font-medium text-left transition-all ${cls} disabled:cursor-default`}
                >
                  <span className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 ${
                    submitted && i === correct ? "border-green-500 bg-green-500 text-white" :
                    submitted && i === selected && i !== correct ? "border-red-400 bg-red-400 text-white" :
                    selected === i ? "border-blue-500 bg-blue-500 text-white" : "border-current bg-transparent"
                  }`}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  {opt}
                  {submitted && i === correct && <CheckCircle size={16} className="ml-auto text-green-500" />}
                  {submitted && i === selected && i !== correct && <XCircle size={16} className="ml-auto text-red-500" />}
                </button>
              );
            })}
          </div>
        </Card>
        {submitted && (
          <Card className={`p-5 mb-4 border-2 ${selected === correct ? "border-green-300 bg-green-50" : "border-red-200 bg-red-50"}`}>
            <div className="flex items-center gap-2 mb-2">
              {selected === correct
                ? <><CheckCircle size={16} className="text-green-600" /><span className="font-bold text-green-700 text-sm">Correct!</span></>
                : <><XCircle size={16} className="text-red-500" /><span className="font-bold text-red-600 text-sm">Incorrect. Correct answer: Option B</span></>
              }
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{question.explanation}</p>
          </Card>
        )}
        <div className="flex items-center justify-between">
          <Btn variant="outline" size="sm" onClick={() => { setSelected(null); setSubmitted(false); setCurrent(c => Math.max(c - 1, 1)); }}>
            ← Previous
          </Btn>
          {!submitted
            ? <Btn size="sm" onClick={handleSubmit} className={selected === null ? "opacity-50 cursor-not-allowed" : ""}>Submit Answer</Btn>
            : <Btn size="sm" onClick={handleNext}>{current === total ? "Finish Test" : "Next →"}</Btn>
          }
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE 8 — PYQ
// ═══════════════════════════════════════════════════════════════════════════════
function PYQPage({ onNavigate, onLogout }: { onNavigate: (p: Page) => void; onLogout: () => void }) {
  const [year, setYear] = useState("All");
  const [subj, setSubj] = useState("All");
  const years = ["All", "2025", "2024", "2023", "2022", "2021", "2020", "2019"];
  const subjects = ["All", "Physics", "Chemistry", "Biology"];
  const papers = [
    { year: "2025", subject: "All", questions: 180, duration: "3h 20m", difficulty: "Medium" },
    { year: "2024", subject: "All", questions: 180, duration: "3h 20m", difficulty: "Hard" },
    { year: "2023", subject: "All", questions: 180, duration: "3h 20m", difficulty: "Medium" },
    { year: "2022", subject: "All", questions: 180, duration: "3h 20m", difficulty: "Easy" },
    { year: "2021", subject: "Physics", questions: 45, duration: "1h", difficulty: "Medium" },
    { year: "2021", subject: "Chemistry", questions: 45, duration: "1h", difficulty: "Hard" },
    { year: "2020", subject: "All", questions: 180, duration: "3h 20m", difficulty: "Hard" },
    { year: "2019", subject: "All", questions: 180, duration: "3h 20m", difficulty: "Easy" },
  ];
  const filtered = papers.filter(p =>
    (year === "All" || p.year === year) &&
    (subj === "All" || p.subject === subj || p.subject === "All")
  );
  const diffColor: Record<string, "green" | "amber" | "red"> = { Easy: "green", Medium: "amber", Hard: "red" };
  return (
    <div className="min-h-screen bg-slate-50" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <AppNav current="pyq" onNavigate={onNavigate} onLogout={onLogout} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-7">
          <h1 className="text-2xl font-extrabold text-slate-900">Previous Year Questions</h1>
          <p className="text-slate-500 text-sm mt-1">500+ authentic NEET PYQs from 2019–2025</p>
        </div>
        <Card className="p-4 mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Filter size={14} className="text-slate-400" />
            <span className="text-sm font-semibold text-slate-600">Filter:</span>
            <div className="flex gap-2 flex-wrap">
              {years.map(y => (
                <button key={y} onClick={() => setYear(y)} className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${year === y ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                  {y}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-slate-600">Subject:</span>
            <div className="flex gap-2 flex-wrap">
              {subjects.map(s => (
                <button key={s} onClick={() => setSubj(s)} className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${subj === s ? "bg-green-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p, i) => (
            <Card key={i} className="p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-extrabold text-slate-900 text-lg">NEET {p.year}</p>
                  <p className="text-xs text-slate-500">{p.subject === "All" ? "Full Paper" : `${p.subject} Section`}</p>
                </div>
                <Badge color={diffColor[p.difficulty]}>{p.difficulty}</Badge>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
                <span className="flex items-center gap-1"><FileText size={12} />{p.questions} Questions</span>
                <span className="flex items-center gap-1"><Clock size={12} />{p.duration}</span>
              </div>
              <Btn size="sm" className="w-full" onClick={() => onNavigate("question")}>
                <Play size={13} /> Start Practice
              </Btn>
            </Card>
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-400">
            <Search size={32} className="mx-auto mb-3 opacity-40" />
            <p className="font-semibold">No papers match the selected filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE 9 — MOCK TEST
// ═══════════════════════════════════════════════════════════════════════════════
function MockTestPage({ onNavigate, onLogout }: { onNavigate: (p: Page) => void; onLogout: () => void }) {
  const tests = [
    { name: "Full Syllabus Test — 01", type: "Full", q: 180, duration: "3h 20m", marks: 720, color: "border-blue-300 bg-blue-50", badge: "blue" as const, recommended: true },
    { name: "Full Syllabus Test — 02", type: "Full", q: 180, duration: "3h 20m", marks: 720, color: "border-blue-200 bg-white", badge: "blue" as const },
    { name: "Physics Sectional Test", type: "Physics", q: 45, duration: "50m", marks: 180, color: "border-amber-200 bg-amber-50", badge: "amber" as const },
    { name: "Chemistry Sectional Test", type: "Chemistry", q: 45, duration: "50m", marks: 180, color: "border-purple-200 bg-purple-50", badge: "purple" as const },
    { name: "Biology Full Test", type: "Biology", q: 90, duration: "1h 40m", marks: 360, color: "border-green-200 bg-green-50", badge: "green" as const },
    { name: "Botany Sectional Test", type: "Botany", q: 45, duration: "50m", marks: 180, color: "border-green-200 bg-white", badge: "green" as const },
    { name: "Zoology Sectional Test", type: "Zoology", q: 45, duration: "50m", marks: 180, color: "border-green-200 bg-white", badge: "green" as const },
    { name: "Rapid Revision Test", type: "Mixed", q: 60, duration: "1h", marks: 240, color: "border-red-200 bg-red-50", badge: "red" as const },
  ];
  return (
    <div className="min-h-screen bg-slate-50" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <AppNav current="mocktest" onNavigate={onNavigate} onLogout={onLogout} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-7">
          <h1 className="text-2xl font-extrabold text-slate-900">Mock Tests</h1>
          <p className="text-slate-500 text-sm mt-1">50+ full-length and sectional tests modeled on the NEET pattern</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {tests.map((t) => (
            <Card key={t.name} className={`p-5 border-2 hover:shadow-md transition-shadow ${t.color}`}>
              <div className="flex items-start justify-between mb-1">
                <h3 className="font-bold text-slate-900">{t.name}</h3>
                {t.recommended && <Badge color="blue">Recommended</Badge>}
              </div>
              <div className="mb-3">
                <Badge color={t.badge}>{t.type}</Badge>
              </div>
              <div className="flex items-center gap-5 text-xs text-slate-500 mb-4">
                <span className="flex items-center gap-1"><FileText size={12} />{t.q} Qs</span>
                <span className="flex items-center gap-1"><Clock size={12} />{t.duration}</span>
                <span className="flex items-center gap-1"><Award size={12} />{t.marks} Marks</span>
              </div>
              <Btn size="sm" variant={t.type === "Full" ? "primary" : "outline"} className="w-full" onClick={() => onNavigate("question")}>
                <Play size={13} /> Start Test
              </Btn>
            </Card>
          ))}
        </div>
        <div className="mt-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-3">
          <Lock size={16} className="text-amber-600 shrink-0" />
          <p className="text-sm text-amber-800"><strong>Premium plan</strong> unlocks unlimited mock tests. You're on Standard — 3 tests remaining this month.</p>
          <Btn size="sm" variant="primary" className="shrink-0 ml-auto" onClick={() => onNavigate("pricing")}>Upgrade</Btn>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE 10 — ANALYTICS
// ═══════════════════════════════════════════════════════════════════════════════
function AnalyticsPage({ onNavigate, onLogout }: { onNavigate: (p: Page) => void; onLogout: () => void }) {
  const weekly = [
    { day: "Mon", questions: 45, accuracy: 68 },
    { day: "Tue", questions: 62, accuracy: 71 },
    { day: "Wed", questions: 38, accuracy: 65 },
    { day: "Thu", questions: 80, accuracy: 74 },
    { day: "Fri", questions: 55, accuracy: 76 },
    { day: "Sat", questions: 90, accuracy: 78 },
    { day: "Sun", questions: 48, accuracy: 72 },
  ];
  const subjectData = [
    { subject: "Physics", accuracy: 68 },
    { subject: "Chemistry", accuracy: 75 },
    { subject: "Botany", accuracy: 82 },
    { subject: "Zoology", accuracy: 71 },
  ];
  const radarData = [
    { subject: "Physics", A: 68 },
    { subject: "Chemistry", A: 75 },
    { subject: "Botany", A: 82 },
    { subject: "Zoology", A: 71 },
    { subject: "PYQs", A: 69 },
    { subject: "Mock Tests", A: 65 },
  ];
  const weakChapters = [
    { name: "Electrostatics", subject: "Physics", accuracy: 38 },
    { name: "Organic Reactions", subject: "Chemistry", accuracy: 42 },
    { name: "Ecology", subject: "Botany", accuracy: 45 },
    { name: "Genetics", subject: "Zoology", accuracy: 47 },
  ];
  return (
    <div className="min-h-screen bg-slate-50" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <AppNav current="analytics" onNavigate={onNavigate} onLogout={onLogout} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-7">
          <h1 className="text-2xl font-extrabold text-slate-900">Performance Analytics</h1>
          <p className="text-slate-500 text-sm mt-1">Track your progress and identify areas for improvement</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
          {[
            { label: "Accuracy", val: "72.4%", icon: <Target size={18} className="text-green-600" />, bg: "bg-green-50", trend: "+3.1%" },
            { label: "Questions Solved", val: "1,248", icon: <FileText size={18} className="text-blue-600" />, bg: "bg-blue-50", trend: "+48" },
            { label: "Avg Daily Questions", val: "62", icon: <TrendingUp size={18} className="text-purple-600" />, bg: "bg-purple-50", trend: "+8" },
            { label: "Best Subject", val: "Botany", icon: <Award size={18} className="text-amber-600" />, bg: "bg-amber-50", trend: "82%" },
          ].map(s => (
            <Card key={s.label} className="p-5">
              <div className={`w-8 h-8 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>{s.icon}</div>
              <p className="text-xl font-extrabold text-slate-900">{s.val}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
              <p className="text-xs text-green-600 font-semibold mt-1">{s.trend} this week</p>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
          <Card className="p-5">
            <h2 className="font-bold text-slate-900 mb-4">Weekly Progress</h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#94a3b8" }} />
                <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="questions" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} name="Questions" />
                <Line type="monotone" dataKey="accuracy" stroke="#16a34a" strokeWidth={2} dot={{ r: 3 }} name="Accuracy %" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
          <Card className="p-5">
            <h2 className="font-bold text-slate-900 mb-4">Subject-wise Performance</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={radarData} layout="vertical" margin={{ left: 10, right: 30, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} tickFormatter={(v) => `${v}%`} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="subject" tick={{ fontSize: 12, fill: "#475569", fontWeight: 600 }} width={80} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v: number) => [`${v}%`, "Accuracy"]} contentStyle={{ fontSize: 12, borderRadius: 10, border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }} cursor={{ fill: "#f1f5f9" }} />
                <Bar dataKey="A" fill="#2563eb" radius={[0, 8, 8, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="p-5">
            <h2 className="font-bold text-slate-900 mb-4">Accuracy by Subject</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={subjectData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12, fill: "#94a3b8" }} unit="%" />
                <YAxis dataKey="subject" type="category" tick={{ fontSize: 12, fill: "#64748b" }} width={70} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }} formatter={(v) => [`${v}%`, "Accuracy"]} />
                <Bar dataKey="accuracy" fill="#2563eb" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-900">Weak Chapters</h2>
              <Badge color="red">Needs Attention</Badge>
            </div>
            <div className="flex flex-col gap-3">
              {weakChapters.map(c => (
                <div key={c.name} className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold text-slate-800">{c.name}</span>
                      <span className="text-xs font-bold text-red-500">{c.accuracy}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full bg-red-400" style={{ width: `${c.accuracy}%` }} />
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{c.subject}</p>
                  </div>
                  <Btn size="sm" variant="outline" onClick={() => onNavigate("practice")}>Practice</Btn>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE 11 — PROFILE
// ═══════════════════════════════════════════════════════════════════════════════
function ProfilePage({ onNavigate, user, onLogout }: { onNavigate: (p: Page) => void; user: User | null; onLogout: () => void }) {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name ?? "");
  const [editPhone, setEditPhone] = useState(user?.phone ?? "");
  const initials = user?.name ? user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "U";
  const planColors: Record<string, "blue" | "green" | "amber"> = { "Free Trial": "amber", "Standard": "blue", "Premium": "green" };

  return (
    <div className="min-h-screen bg-slate-50" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <AppNav current={"profile" as Page} onNavigate={onNavigate} onLogout={onLogout} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-2xl font-extrabold text-slate-900 mb-6">My Profile</h1>
        <Card className="p-6 mb-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-3xl font-extrabold shrink-0">
              {initials}
            </div>
            <div className="flex-1">
              {editing ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 block mb-1">Full Name</label>
                    <input value={editName} onChange={e => setEditName(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 block mb-1">Email</label>
                    <input value={user?.email ?? ""} readOnly className="w-full border border-slate-100 rounded-xl px-3 py-2 text-sm bg-slate-100 text-slate-400 cursor-not-allowed" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 block mb-1">Mobile</label>
                    <input value={editPhone} onChange={e => setEditPhone(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-extrabold text-slate-900">{user?.name ?? "User"}</h2>
                  <p className="text-slate-500 text-sm">{user?.email ?? "—"}</p>
                  {user?.phone && <p className="text-slate-500 text-sm">{user.phone}</p>}
                  <div className="flex items-center gap-2 mt-2">
                    <Badge color={planColors[user?.plan ?? "Free Trial"] ?? "blue"}>{user?.plan ?? "Free Trial"}</Badge>
                    <span className="text-xs text-slate-400">Member since {user?.joinedAt ?? "—"}</span>
                  </div>
                </>
              )}
            </div>
            <div className="flex sm:flex-col gap-2">
              <Btn size="sm" variant={editing ? "primary" : "outline"} onClick={() => setEditing(!editing)}>
                {editing ? "Save Changes" : "Edit Profile"}
              </Btn>
              {editing && <Btn size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Btn>}
            </div>
          </div>
        </Card>
        <Card className="p-6 mb-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-900">Current Plan</h2>
            <Badge color={planColors[user?.plan ?? "Free Trial"] ?? "blue"}>{user?.plan ?? "Free Trial"}</Badge>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
            {[
              { label: "Plan", val: user?.plan ?? "Free Trial" },
              { label: "Billing", val: user?.plan === "Free Trial" ? "Trial" : "Monthly" },
              { label: "Member Since", val: user?.joinedAt ?? "—" },
              { label: "MCQ Access", val: "Unlimited" },
              { label: "Mock Tests", val: user?.plan === "Free Trial" ? "1/month" : user?.plan === "Standard" ? "3/month" : "Unlimited" },
              { label: "Analytics", val: user?.plan === "Premium" ? "Advanced" : "Basic" },
            ].map(f => (
              <div key={f.label} className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-400 mb-0.5">{f.label}</p>
                <p className="text-sm font-bold text-slate-800">{f.val}</p>
              </div>
            ))}
          </div>
          <Btn variant="green" onClick={() => onNavigate("pricing")}>
            <TrendingUp size={15} /> Upgrade to Premium
          </Btn>
        </Card>
        <Card className="p-6">
          <h2 className="font-bold text-slate-900 mb-4">Security</h2>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
              <div>
                <p className="text-sm font-semibold text-slate-800">Password</p>
                <p className="text-xs text-slate-400">Last changed 45 days ago</p>
              </div>
              <Btn size="sm" variant="outline">Change Password</Btn>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-red-50">
              <div>
                <p className="text-sm font-semibold text-red-700">Delete Account</p>
                <p className="text-xs text-red-400">This action is permanent</p>
              </div>
              <Btn size="sm" variant="danger">Delete</Btn>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE 12 — ADMIN
// ═══════════════════════════════════════════════════════════════════════════════
function AdminPage({ onNavigate, onLogout }: { onNavigate: (p: Page) => void; onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<"overview" | "questions" | "users">("overview");
  const users = [
    { name: "Priya Sharma", email: "priya@gmail.com", plan: "Premium", status: "Active", joined: "Nov 2025" },
    { name: "Arjun Mehta", email: "arjun@gmail.com", plan: "Standard", status: "Active", joined: "Oct 2025" },
    { name: "Sneha Rao", email: "sneha@gmail.com", plan: "Standard", status: "Active", joined: "Dec 2025" },
    { name: "Karan Singh", email: "karan@gmail.com", plan: "Trial", status: "Expired", joined: "Dec 2025" },
    { name: "Divya Nair", email: "divya@gmail.com", plan: "Premium", status: "Active", joined: "Sep 2025" },
  ];
  const questions = [
    { id: "Q-1248", subject: "Physics", chapter: "Laws of Motion", difficulty: "Medium", status: "Published" },
    { id: "Q-1247", subject: "Chemistry", chapter: "Equilibrium", difficulty: "Hard", status: "Published" },
    { id: "Q-1246", subject: "Botany", chapter: "Cell Biology", difficulty: "Easy", status: "Draft" },
    { id: "Q-1245", subject: "Zoology", chapter: "Human Physiology", difficulty: "Hard", status: "Published" },
    { id: "Q-1244", subject: "Physics", chapter: "Optics", difficulty: "Medium", status: "Published" },
  ];
  const subjectBadgeColor: Record<string, "blue" | "amber" | "green"> = { Physics: "blue", Chemistry: "amber", Botany: "green", Zoology: "green" };
  const diffBadgeColor: Record<string, "green" | "amber" | "red"> = { Easy: "green", Medium: "amber", Hard: "red" };
  const planBadgeColor: Record<string, "green" | "blue" | "amber"> = { Premium: "green", Standard: "blue", Trial: "amber" };
  return (
    <div className="min-h-screen bg-slate-50" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <AppNav current="dashboard" onNavigate={onNavigate} onLogout={onLogout} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-7">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-extrabold text-slate-900">Admin Panel</h1>
              <Badge color="purple">Admin</Badge>
            </div>
            <p className="text-slate-500 text-sm">Manage questions, users, and platform settings</p>
          </div>
          <Btn size="sm" variant="ghost" onClick={() => onNavigate("dashboard")}>← Back to Dashboard</Btn>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
          {[
            { label: "Total Users", val: "3,482", icon: <Users size={18} className="text-blue-600" />, bg: "bg-blue-50", sub: "+124 this month" },
            { label: "Active Subscribers", val: "1,259", icon: <CheckCircle size={18} className="text-green-600" />, bg: "bg-green-50", sub: "36% of users" },
            { label: "Total Questions", val: "10,248", icon: <FileText size={18} className="text-purple-600" />, bg: "bg-purple-50", sub: "+48 this week" },
            { label: "Monthly Revenue", val: "₹1.86L", icon: <TrendingUp size={18} className="text-amber-600" />, bg: "bg-amber-50", sub: "+18% MoM" },
          ].map(s => (
            <Card key={s.label} className="p-5">
              <div className={`w-8 h-8 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>{s.icon}</div>
              <p className="text-2xl font-extrabold text-slate-900">{s.val}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
              <p className="text-xs text-green-600 font-semibold mt-1">{s.sub}</p>
            </Card>
          ))}
        </div>
        <div className="flex gap-1 mb-5 bg-slate-100 p-1 rounded-xl w-fit">
          {(["overview", "questions", "users"] as const).map(t => (
            <button key={t} onClick={() => setActiveTab(t)} className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-colors ${activeTab === t ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
              {t}
            </button>
          ))}
        </div>
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-5">
              <h2 className="font-bold text-slate-900 mb-4">Bulk Upload</h2>
              <div className="flex flex-col gap-3">
                {["Upload CSV", "Upload Excel"].map(u => (
                  <div key={u} className="border-2 border-dashed border-slate-200 rounded-xl p-5 text-center hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer">
                    <Upload size={20} className="mx-auto text-slate-400 mb-2" />
                    <p className="text-sm font-semibold text-slate-700">{u}</p>
                    <p className="text-xs text-slate-400 mt-1">Click or drag to upload</p>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-5">
              <h2 className="font-bold text-slate-900 mb-4">Quick Actions</h2>
              <div className="flex flex-col gap-3">
                {[
                  { label: "Add New Question", icon: <FileText size={15} />, color: "text-blue-600" },
                  { label: "Create Mock Test", icon: <ClipboardList size={15} />, color: "text-green-600" },
                  { label: "Export User Report", icon: <BarChart2 size={15} />, color: "text-purple-600" },
                  { label: "Platform Settings", icon: <Settings size={15} />, color: "text-slate-600" },
                ].map(a => (
                  <button key={a.label} className={`flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-50 hover:bg-blue-50 transition-colors text-sm font-semibold ${a.color}`}>
                    {a.icon}{a.label}<ChevronRight size={14} className="ml-auto text-slate-300" />
                  </button>
                ))}
              </div>
            </Card>
          </div>
        )}
        {activeTab === "questions" && (
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="font-bold text-slate-900">Question Bank</h2>
              <div className="flex gap-2">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input className="border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-48" placeholder="Search questions..." />
                </div>
                <Btn size="sm">+ Add Question</Btn>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    {["ID", "Subject", "Chapter", "Difficulty", "Status", "Actions"].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {questions.map(q => (
                    <tr key={q.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{q.id}</td>
                      <td className="px-5 py-3.5"><Badge color={subjectBadgeColor[q.subject] ?? "blue"}>{q.subject}</Badge></td>
                      <td className="px-5 py-3.5 text-slate-700 font-medium">{q.chapter}</td>
                      <td className="px-5 py-3.5"><Badge color={diffBadgeColor[q.difficulty] ?? "amber"}>{q.difficulty}</Badge></td>
                      <td className="px-5 py-3.5"><Badge color={q.status === "Published" ? "green" : "amber"}>{q.status}</Badge></td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-2">
                          <button className="text-xs text-blue-600 font-semibold hover:underline">Edit</button>
                          <button className="text-xs text-red-500 font-semibold hover:underline">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
        {activeTab === "users" && (
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="font-bold text-slate-900">User Management</h2>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-48" placeholder="Search users..." />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    {["Name", "Email", "Plan", "Status", "Joined", "Actions"].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.email} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">{u.name[0]}</div>
                          <span className="font-semibold text-slate-800">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">{u.email}</td>
                      <td className="px-5 py-3.5"><Badge color={planBadgeColor[u.plan] ?? "blue"}>{u.plan}</Badge></td>
                      <td className="px-5 py-3.5"><Badge color={u.status === "Active" ? "green" : "red"}>{u.status}</Badge></td>
                      <td className="px-5 py-3.5 text-slate-400 text-xs">{u.joined}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-2">
                          <button className="text-xs text-blue-600 font-semibold hover:underline">View</button>
                          <button className="text-xs text-slate-400 hover:text-red-500 font-semibold hover:underline">Suspend</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <p className="text-xs text-slate-400">Showing 5 of 3,482 users</p>
              <div className="flex gap-2">
                <button className="px-3 py-1 text-xs border border-slate-200 rounded-lg hover:bg-white">Previous</button>
                <button className="px-3 py-1 text-xs border border-slate-200 rounded-lg hover:bg-white">Next</button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ROOT APP
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [user, setUser] = useState<User | null>(() => getSession());

  const nav = (p: Page) => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const handleLogin = (u: User) => setUser(u);
  const handleLogout = () => { clearSession(); setUser(null); };

  const authProps = { onLogout: handleLogout };
  const dashProps = { ...authProps, user };

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', Inter, sans-serif" }}>
      {page === "home" && <HomePage onNavigate={nav} />}
      {page === "pricing" && <PricingPage onNavigate={nav} />}
      {page === "login" && <LoginPage onNavigate={nav} onLogin={handleLogin} />}
      {page === "signup" && <SignupPage onNavigate={nav} onLogin={handleLogin} />}
      {page === "dashboard" && <DashboardPage onNavigate={nav} {...dashProps} />}
      {page === "practice" && <PracticePage onNavigate={nav} {...authProps} />}
      {page === "question" && <QuestionPage onNavigate={nav} {...authProps} />}
      {page === "pyq" && <PYQPage onNavigate={nav} {...authProps} />}
      {page === "mocktest" && <MockTestPage onNavigate={nav} {...authProps} />}
      {page === "analytics" && <AnalyticsPage onNavigate={nav} {...authProps} />}
      {page === "profile" && <ProfilePage onNavigate={nav} {...dashProps} />}
      {page === "admin" && <AdminPage onNavigate={nav} {...authProps} />}
    </div>
  );
}
