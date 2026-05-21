"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertTriangle, KeyRound, ShieldAlert, CheckCircle, UserPlus } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [greetingIndex, setGreetingIndex] = useState(0);
  const [greetingVisible, setGreetingVisible] = useState(true);

  const greetings = [
    { greeting: "NEW ACCOUNT", subtitle: "register node" },
    { greeting: "JOIN NETWORK", subtitle: "connect grid" },
    { greeting: "CREATE KEY", subtitle: "secure access" },
    { greeting: "WELCOME", subtitle: "setup profile" },
  ];

  useEffect(() => {
    const cycle = window.setInterval(() => {
      setGreetingVisible(false);
      window.setTimeout(() => {
        setGreetingIndex((current) => (current + 1) % greetings.length);
        setGreetingVisible(true);
      }, 300);
    }, 2600);

    return () => window.clearInterval(cycle);
  }, []);

  const handleRegister = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      window.localStorage.setItem(
        "ecogrid_registered_user",
        JSON.stringify({ email: email.trim().toLowerCase(), password })
      );
      setMessage("Registration complete. Redirecting to login...");
      setIsSubmitting(false);

      window.setTimeout(() => {
        router.push("/login");
      }, 1200);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#fdfbf7] dark:bg-slate-900 flex items-center justify-center p-2 sm:p-4 selection:bg-[#ff5e8c] selection:text-white overflow-hidden">
      {/* Decorative Neo-Brutalist elements matching Login */}
      <div className="absolute top-10 left-10 w-32 h-32 bg-[#ffe500] rounded-full border-4 border-black shadow-[6px_6px_0px_0px_#000000] -z-10 animate-bounce" style={{ animationDuration: '3s' }} />
      <div className="absolute bottom-20 right-10 w-24 h-24 bg-[#06b6d4] border-4 border-black shadow-[6px_6px_0px_0px_#000000] -z-10 rotate-12" />
      <div className="absolute top-40 right-32 w-16 h-16 bg-[#ff5e8c] rounded-lg border-4 border-black shadow-[4px_4px_0px_0px_#000000] -z-10 -rotate-12" />
      
      <div className="w-full max-w-md relative z-20">
        {/* Dynamic Greeting Header - Pastel Teal/Green Theme */}
        <div className="neo-card border-4 border-black shadow-[4px_4px_0px_0px_#000000] p-3 mb-4 text-center transform rotate-2" style={{ backgroundColor: '#a7f3d0' }}>
          <div className={`transition-all duration-300 ${greetingVisible ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"}`}>
            <h2 className="text-3xl font-black text-black uppercase tracking-tight">
              {greetings[greetingIndex].greeting}
            </h2>
            <p className="text-[10px] font-bold text-black uppercase tracking-widest mt-0.5">
              {greetings[greetingIndex].subtitle}
            </p>
          </div>
        </div>

        {/* Main Register Card - Pastel Teal Background */}
        <div className="neo-card dark:bg-slate-800 border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000]" style={{ backgroundColor: '#ccfbf1' }}>
          <div className="mb-4 border-b-4 border-black pb-3 text-center">
            <h1 className="text-2xl font-black uppercase text-black dark:text-white flex items-center justify-center gap-2">
              <UserPlus className="w-6 h-6 text-black dark:text-white" /> Node Register
            </h1>
            <p className="text-xs font-bold text-slate-500 uppercase mt-1 tracking-wide">
              EcoGrid Nexus Control
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-black uppercase text-black dark:text-white tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" /> Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="operator@nexus.org"
                className="w-full bg-[#fdfbf7] dark:bg-slate-900 border-3 border-black px-3 py-2 text-black dark:text-white font-bold outline-none transition-all focus:shadow-[4px_4px_0px_0px_#06b6d4] focus:-translate-y-1 rounded-none"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-black uppercase text-black dark:text-white tracking-wider flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" /> Security Key
              </label>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#fdfbf7] dark:bg-slate-900 border-3 border-black px-3 py-2 text-black dark:text-white font-bold outline-none transition-all focus:shadow-[4px_4px_0px_0px_#ff5e8c] focus:-translate-y-1 rounded-none"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-black uppercase text-black dark:text-white tracking-wider flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" /> Confirm Security Key
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#fdfbf7] dark:bg-slate-900 border-3 border-black px-3 py-2 text-black dark:text-white font-bold outline-none transition-all focus:shadow-[4px_4px_0px_0px_#a7f3d0] focus:-translate-y-1 rounded-none"
                required
              />
            </div>

            {error ? (
              <div className="bg-[#ff5e8c] text-white border-3 border-black p-2 font-bold text-xs flex items-start gap-2 shadow-[2px_2px_0px_0px_#000000]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            ) : null}

            {message ? (
              <div className="bg-[#10b981] text-white border-3 border-black p-2 font-bold text-xs flex items-start gap-2 shadow-[2px_2px_0px_0px_#000000]">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{message}</span>
              </div>
            ) : null}

            <button 
              type="submit" 
              className="w-full bg-[#10b981] text-white font-black uppercase tracking-widest text-base py-3 mt-2 border-4 border-black shadow-[4px_4px_0px_0px_#000000] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all active:translate-y-[4px] active:shadow-none"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Registering Node..." : "Register"}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t-4 border-black border-dashed flex flex-col gap-2">
            <p className="text-[11px] font-bold text-black dark:text-white uppercase tracking-wider text-center">
              Already registered? <Link href="/login" className="text-[#ff5e8c] hover:bg-[#ff5e8c] hover:text-white dark:hover:text-black transition-colors px-1 border-b-2 border-[#ff5e8c]">Sign In</Link>
            </p>
            <div className="bg-slate-100 dark:bg-slate-900 border-2 border-black p-2 text-[9px] font-bold text-slate-500 uppercase text-center mt-1">
              Admin access remains available at <span className="text-black dark:text-white">admin@test.com</span> / <span className="text-black dark:text-white">admin</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
