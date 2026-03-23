"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  ListOrdered,
  CreditCard,
  Settings,
  Stethoscope,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/auth";

const NAV_ITEMS = [
  { href: "/dashboard",              label: "Dashboard",    icon: LayoutDashboard, roles: ["admin","receptionist","doctor"] },
  { href: "/dashboard/queue",        label: "Queue",        icon: ListOrdered,     roles: ["admin","receptionist"] },
  { href: "/dashboard/appointments", label: "Appointments", icon: CalendarDays,    roles: ["admin","receptionist"] },
  { href: "/dashboard/patients",     label: "Patients",     icon: Users,           roles: ["admin","receptionist"] },
  { href: "/dashboard/billing",      label: "Billing",      icon: CreditCard,      roles: ["admin","receptionist"] },
  { href: "/doctor/queue",           label: "Doctor View",  icon: Stethoscope,     roles: ["admin","doctor"] },
  { href: "/dashboard/settings",     label: "Settings",     icon: Settings,        roles: ["admin"] },
];

interface SidebarProps {
  role: UserRole;
  clinicName: string;
}

export function Sidebar({ role, clinicName }: SidebarProps) {
  const pathname = usePathname();

  const visible = NAV_ITEMS.filter((item) => item.roles.includes(role));

  return (
    <aside className="flex h-screen w-60 flex-col border-r border-gray-200 bg-white">
      <div className="flex h-16 items-center border-b border-gray-200 px-4">
        <span className="text-sm font-semibold text-gray-900 truncate">{clinicName}</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {visible.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
