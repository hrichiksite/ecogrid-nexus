"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  BarChart3,
  Zap,
  Camera,
  Map,
  AlertTriangle,
  Settings,
  Sun,
  Moon,
  Leaf,
  Menu,
  X,
  Award,
  Wallet,
  Users,
  LogOut
} from "lucide-react";
import { useTheme } from "next-themes";

export function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false); // Mobile menu drawer toggle state
  const [isAdmin, setIsAdmin] = useState(false);

  const handleLogout = () => {
    window.localStorage.removeItem("ecogrid_auth");
    router.push("/login");
  };

  useEffect(() => {
    setMounted(true);
    const auth = window.localStorage.getItem("ecogrid_auth");
    if (auth) {
      try {
        const parsed = JSON.parse(auth);
        setIsAdmin(!!parsed.isAdmin);
      } catch {
        setIsAdmin(false);
      }
    }
  }, [pathname]); // Refresh when page changes or mount

  const adminNavigation = [
    { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
    { name: "Climate Twin", href: "/climate-twin", icon: Zap },
    { name: "Climate Map", href: "/climate-map", icon: Map },
    { name: "Disaster Alert", href: "/disaster-prediction", icon: AlertTriangle },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  const publicNavigation = [
    { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
    { name: "Climate Twin", href: "/climate-twin", icon: Zap },
    { name: "WasteVision", href: "/waste-vision", icon: Camera },
    { name: "Climate Map", href: "/climate-map", icon: Map },
    { name: "Disaster Alert", href: "/disaster-prediction", icon: AlertTriangle },
    { name: "Rankings", href: "/rankings", icon: Award },
    { name: "Eco Wallet", href: "/wallet", icon: Wallet },
    { name: "Community", href: "/community", icon: Users },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  const navigation = isAdmin ? adminNavigation : publicNavigation;

  // Close drawer on pathname change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  const isDarkMode = mounted && theme === "dark";

  const toggleTheme = () => {
    setTheme(isDarkMode ? "light" : "dark");
  };

  const NavContent = () => (
    <div className="flex flex-col h-full justify-between p-6">
      {/* Brand Section */}
      <div className="space-y-8">
        <Link href="/dashboard" className="flex items-center gap-3 group mt-2">
          <div className="flex size-12 items-center justify-center rounded-full border-3 border-black dark:border-white bg-[#ff5e8c] text-white shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff] transition-all group-hover:scale-105">
            <Leaf className="size-6 fill-white" />
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-black uppercase tracking-tight text-black dark:text-white">
              EcoGrid
            </span>
            <span className="block text-[11px] font-black uppercase tracking-[0.2em] text-[#ff5e8c] dark:text-[#ff5e8c]">
              Nexus
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <div className="flex flex-col gap-3">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full justify-start h-12 gap-3.5 px-4 font-black transition-all border-2 border-black rounded-full",
                    isActive
                      ? "bg-[#ffe500] text-black border-black shadow-[3px_3px_0px_0px_#000000] hover:bg-[#ffe500] hover:text-black dark:shadow-[3px_3px_0px_0px_#ffffff]"
                      : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-transparent hover:bg-slate-100 dark:hover:bg-slate-700 hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white"
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  <span className="uppercase text-xs tracking-wider font-extrabold">
                    {item.name}
                  </span>
                </Button>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Theme Toggler in Sidebar Footer */}
      <div className="mt-8 border-t-2 border-dashed border-slate-350 dark:border-slate-700 pt-6 space-y-4">
        <div 
          onClick={toggleTheme}
          className="flex items-center justify-between border-3 border-black dark:border-white bg-muted dark:bg-slate-800 px-4 py-3 rounded-xl shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff] cursor-pointer hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_#000000] transition-all"
        >
          <div className="flex items-center gap-3">
            {isDarkMode ? (
              <Moon className="w-5 h-5 text-white shrink-0" />
            ) : (
              <Sun className="w-5 h-5 text-black shrink-0" />
            )}
            <span className="text-xs font-black uppercase tracking-wider text-black dark:text-white">
              {isDarkMode ? "DARK MODE" : "LIGHT MODE"}
            </span>
          </div>
          {mounted ? (
            <Switch
              checked={isDarkMode}
              onCheckedChange={(val) => setTheme(val ? "dark" : "light")}
              aria-label="Toggle theme"
              onClick={(e) => e.stopPropagation()} // Prevent double trigger
              className="scale-90 accent-black"
            />
          ) : (
            <div className="w-9 h-5 rounded-full bg-slate-300 dark:bg-slate-700 animate-pulse" />
          )}
        </div>

        {/* Sign Out Button below Toggler */}
        <Button
          onClick={handleLogout}
          className="w-full justify-start h-12 gap-3.5 px-4 font-black transition-all border-3 border-black bg-rose-500 hover:bg-rose-600 text-white rounded-xl shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_#000000] dark:hover:shadow-[4px_4px_0px_0px_#ffffff] cursor-pointer"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <span className="uppercase text-xs tracking-wider font-extrabold">
            Sign Out
          </span>
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* --- DESKTOP FIXED SIDEBAR --- */}
      <aside className="hidden md:block fixed inset-y-0 left-0 z-40 w-72 bg-white dark:bg-slate-900 border-r-3 border-black dark:border-white h-screen transition-transform duration-300">
        <NavContent />
      </aside>

      {/* --- MOBILE FIXED HEADER --- */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 h-16 bg-white dark:bg-slate-900 border-b-3 border-black dark:border-white px-4 flex items-center justify-between shadow-[0px_3px_0px_0px_rgba(0,0,0,0.15)]">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-full border-2 border-black dark:border-white bg-[#ff5e8c] text-white">
            <Leaf className="size-4.5 fill-white" />
          </div>
          <span className="text-sm font-black uppercase tracking-tight text-black dark:text-white">
            EcoGrid
          </span>
        </Link>

        {/* Hamburger Menu Toggle Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          className="flex size-10 items-center justify-center border-2 border-black dark:border-white bg-[#ffe500] text-black shadow-[2px_2px_0px_0px_#000000] dark:shadow-[2px_2px_0px_0px_#ffffff] rounded-lg focus:outline-none hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
        >
          {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </header>

      {/* --- MOBILE NAVIGATION DRAWER OVERLAY --- */}
      <div
        className={cn(
          "md:hidden fixed inset-0 z-30 bg-black/40 backdrop-blur-sm transition-opacity duration-300 pointer-events-none opacity-0",
          isOpen && "pointer-events-auto opacity-100"
        )}
        onClick={() => setIsOpen(false)}
      />

      <aside
        className={cn(
          "md:hidden fixed top-0 bottom-0 left-0 z-40 w-72 bg-white dark:bg-slate-900 border-r-3 border-black dark:border-white h-full transform -translate-x-full transition-transform duration-300 ease-in-out shadow-[5px_0px_0px_0px_rgba(0,0,0,0.25)]",
          isOpen && "translate-x-0"
        )}
      >
        {/* Close Button Inside Drawer */}
        <div className="absolute top-4 right-4 z-50">
          <button
            onClick={() => setIsOpen(false)}
            className="flex size-9 items-center justify-center border-2 border-black bg-slate-100 hover:bg-slate-200 text-black rounded-lg focus:outline-none"
          >
            <X className="size-4" />
          </button>
        </div>
        <NavContent />
      </aside>
    </>
  );
}
