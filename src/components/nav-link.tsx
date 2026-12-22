"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export function NavLink({
  href,
  className,
  activeClassName = "text-text font-semibold",
  inactiveClassName = "",
  children,
  ...props
}: {
  href: string;
  className?: string;
  activeClassName?: string;
  inactiveClassName?: string;
  children: React.ReactNode;
} & Omit<React.ComponentProps<typeof Link>, "href" | "className" | "children">) {
  const pathname = usePathname();
  const active =
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  return (
    <Link
      href={href}
      className={cn(className, active ? activeClassName : inactiveClassName)}
      aria-current={active ? "page" : undefined}
      {...props}
    >
      {children}
    </Link>
  );
}