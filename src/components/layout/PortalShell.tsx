"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogOut, KeyRound, Settings } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export interface NavGroup {
  group: string;
  items: {
    label: string;
    href: string;
    icon: React.ReactNode;
  }[];
}

interface PortalShellProps {
  portalTitle: string;
  userName: string;
  userRoleLabel: string;
  navGroups: NavGroup[];
  children: React.ReactNode;
}

export function PortalShell({
  portalTitle,
  userName,
  userRoleLabel,
  navGroups,
  children,
}: PortalShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex bg-[#F3F5F4] text-gray-800">
      {/* Overlay Mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Hijau Tua */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 bg-[#155D3B] text-white flex flex-col transition-all duration-200 ${
          sidebarOpen ? "w-72" : "w-20"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        {/* Identitas Brand */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
          <div className="flex items-center gap-3 overflow-hidden">
            <img
              src="/logo/Logo.png"
              alt="Logo.png"
              className="w-9 h-9 rounded-full bg-white p-0.5 shrink-0"
            />
            {sidebarOpen && (
              <div className="leading-tight">
                <p className="font-bold text-sm tracking-wide">AL-KHOLILY</p>
                <p className="text-[11px] text-[#E9F4EC]/80">{portalTitle}</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-white/80 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Menu Navigasi */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
          {navGroups.map((group) => (
            <div key={group.group}>
              {sidebarOpen && (
                <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#E9F4EC]/60">
                  {group.group}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        active
                          ? "bg-[#219653] text-white shadow-sm"
                          : "text-[#E9F4EC]/90 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="shrink-0">{item.icon}</span>
                        {sidebarOpen && <span className="truncate">{item.label}</span>}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-100 hover:bg-red-600/80 transition-colors"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header Atas */}
        <header className="h-16 bg-white border-b border-gray-200 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#526259] hover:bg-[#E9F4EC]"
              aria-label="Buka Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSidebarOpen((s) => !s)}
              className="hidden lg:flex p-2 rounded-lg text-[#526259] hover:bg-[#E9F4EC]"
              aria-label="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-sm lg:text-base font-bold text-[#155D3B]">
                SISTEM INFORMASI RAPORT DINIYAH
              </h1>
              <p className="text-xs text-[#526259] hidden sm:block">
                YAYASAN PONDOK PESANTREN AL-KHOLILY
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">{userName}</p>
              <span className="inline-block px-2 py-0.5 text-[11px] font-medium rounded bg-[#E9F4EC] text-[#155D3B]">
                {userRoleLabel}
              </span>
            </div>
            <div className="relative">
              <button
                onClick={() => setAccountMenuOpen((o) => !o)}
                className="w-10 h-10 flex items-center justify-center rounded-lg text-[#526259] hover:bg-[#E9F4EC]"
                aria-label="Pengaturan Akun"
              >
                <Settings className="w-5 h-5" />
              </button>

              {/* Dropdown Menu Akun */}
              {accountMenuOpen && (
                <div className="absolute right-0 z-50 mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-lg py-2">
                  <Link
                    href={`${pathname.startsWith("/guru") ? "/guru" : "/admin"}/pengaturan-akun#username`}
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#E9F4EC]"
                  >
                    <Settings className="w-4 h-4 text-[#155D3B]" />
                    Ganti Username
                  </Link>
                  <Link
                    href={`${pathname.startsWith("/guru") ? "/guru" : "/admin"}/pengaturan-akun#password`}
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#E9F4EC]"
                  >
                    <KeyRound className="w-4 h-4 text-[#155D3B]" />
                    Ganti Password
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 border-t border-gray-100 mt-1"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Konten Utama */}
        <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
