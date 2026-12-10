"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { StudyGroup } from "@/lib/types";

interface NavbarProps {
  groups: StudyGroup[];
  selectedGroupId: string;
  onSelectGroup?: (groupId: string) => void;
}

export function Navbar({
  groups,
  selectedGroupId,
  onSelectGroup,
}: NavbarProps) {
  const pathname = usePathname();
  const activeGroup =
    groups.find((g) => g.id === selectedGroupId) ?? groups[0];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Sparkles className="h-4 w-4 text-emerald-400" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              EntreClases
            </span>
          </Link>
          <span className="hidden text-sm text-slate-400 md:inline">
            Tu tiempo también hace match.
          </span>
        </div>

        <nav className="flex items-center gap-2 text-sm">
          <Link
            href="/dashboard"
            className={`rounded-lg px-3 py-1.5 font-medium transition ${
              pathname === "/dashboard" || pathname === "/"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Panel
          </Link>
          <Link
            href={`/grupo/${activeGroup.id}`}
            className={`rounded-lg px-3 py-1.5 font-medium transition ${
              pathname?.startsWith("/grupo")
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Matriz semanal
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          {onSelectGroup ? (
            <select
              aria-label="Seleccionar grupo de estudio"
              value={activeGroup.id}
              onChange={(e) => onSelectGroup(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white"
            >
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.nombre}
                </option>
              ))}
            </select>
          ) : (
            <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700">
              {activeGroup.nombre}
            </span>
          )}

          <div className="hidden items-center gap-2 sm:flex">
            <span className="text-xs font-medium text-slate-500">Tu grupo</span>
            <div className="flex -space-x-2">
              {activeGroup.miembros.map((member) => (
                <span
                  key={member.id}
                  title={`${member.nombre} · ${member.carrera}`}
                  className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-xs font-semibold text-white shadow-sm ${member.color}`}
                >
                  {member.iniciales}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
