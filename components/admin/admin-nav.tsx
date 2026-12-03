"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="mt-6">
      <ul className="space-y-0.5">
        {items.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2 rounded-sm px-3 py-2 text-sm transition-colors ${
                  active ? "bg-hull text-fog" : "text-haze hover:bg-hull/60 hover:text-fog"
                }`}
              >
                <span aria-hidden className={`h-1.5 w-1.5 ${active ? "bg-gate" : "bg-transparent"}`} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
