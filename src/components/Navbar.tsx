"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "./ThemeProvider";
import { useLanguage } from "./LanguageProvider";
import {
  LayoutDashboard,
  ListTodo,
  FolderKanban,
  BarChart3,
  Sun,
  Moon,
  LogOut,
  Globe,
  Trello,
} from "lucide-react";

export function Navbar() {
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  if (!session) return null;

  const user = session.user as any;
  const isDeveloper = user?.role === "developer";

  return (
    <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white"
          >
            <Trello className="text-blue-600 dark:text-blue-400" size={24} />
            {language === "zh" ? "任务看板" : "Task Board"}
          </Link>

          <div className="flex items-center gap-4">
            {isDeveloper && (
              <>
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                >
                  <LayoutDashboard size={18} />
                  {t("nav.dashboard")}
                </Link>
                <Link
                  href="/dashboard/mytasks"
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                >
                  <ListTodo size={18} />
                  {t("nav.mytasks")}
                </Link>
              </>
            )}
            <Link
              href="/dashboard/requirements"
              className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              <FolderKanban size={18} />
              {t("nav.requirements")}
            </Link>
            {isDeveloper && (
              <Link
                href="/dashboard/stats"
                className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                <BarChart3 size={18} />
                {t("nav.stats")}
              </Link>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Language Toggle */}
          <button
            onClick={() => setLanguage(language === "zh" ? "en" : "zh")}
            className="flex items-center gap-1 px-2 py-1 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            title={language === "zh" ? "Switch to English" : "切换到中文"}
          >
            <Globe size={18} />
            <span className="text-sm">{language === "zh" ? "EN" : "中"}</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {/* User Info */}
          <span className="text-sm text-gray-600 dark:text-gray-300">
            {user?.name || user?.username}
            <span className="ml-2 text-xs text-gray-400">
              ({user?.role === "developer" ? t("auth.developer") : t("auth.field")})
            </span>
          </span>

          {/* Logout */}
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:text-red-700"
          >
            <LogOut size={16} />
            {t("nav.logout")}
          </button>
        </div>
      </div>
    </nav>
  );
}
