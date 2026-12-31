import type { IconName } from "@chess/ui/components/drawing";
import { Icon, Piece } from "@chess/ui/components/drawing";
import type { LinkProps } from "@tanstack/react-router";
import { Link, useMatchRoute } from "@tanstack/react-router";
import { cn } from "cn";
import type { ReactElement, ReactNode } from "react";
import { t } from "../i18n/language.ts";
import type { AppText } from "../i18n/language.ts";
import { api } from "../lib/api.ts";
import { Feedback } from "./feedback.tsx";

interface Place {
  icon: IconName;
  name: keyof AppText["menu"];
  to: LinkProps["to"];
}

const PLACES: Array<Place> = [
  { icon: "inicio", name: "home", to: "/app" },
  { icon: "jogar", name: "play", to: "/app/play" },
  { icon: "analise", name: "analysis", to: "/app/analysis" },
  { icon: "lembrar", name: "review", to: "/app/review" },
  { icon: "mestres", name: "coaches", to: "/app/coaches" },
];

const PROFILE: Place = { icon: "perfil", name: "profile", to: "/app/profile" };

const ITEM =
  "grid min-w-0 flex-1 cursor-pointer content-center justify-items-center gap-0.5 rounded-md text-xs font-semibold text-rail-foreground -outline-offset-3 focus-visible:outline-primary hover:bg-white/8 aria-[current=page]:bg-white/12 aria-[current=page]:text-white md:flex-none md:py-1.5";

function Item({ icon, name, to }: Place): ReactElement {
  // The ranking is a tab of the profile, at an address of its own.
  const isInside = Boolean(useMatchRoute()({ to: "/app/ranking" })) && to === PROFILE.to;
  return (
    <Link
      activeOptions={{ exact: to === "/app", includeSearch: false }}
      className={ITEM}
      to={to}
      {...(isInside && { "aria-current": "page" as const })}
    >
      <Icon className="size-7" name={icon} />
      {t().menu[name]}
    </Link>
  );
}

export function Layout({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}): ReactElement {
  return (
    <div className="grid min-h-dvh pb-18 md:grid-cols-[76px_minmax(0,1fr)] md:pb-0">
      <nav
        aria-label={t().menu.label}
        className="fixed inset-x-0 bottom-0 z-2 flex h-18 gap-0.5 bg-rail p-1.5 md:sticky md:top-0 md:h-dvh md:flex-col md:gap-1 md:overflow-auto md:px-1.5 md:py-4"
      >
        <Piece className="mx-auto mb-2 hidden size-8 md:block" color="w" type="r" />
        {PLACES.map((place) => (
          <Item key={place.name} {...place} />
        ))}
        <span aria-hidden className="hidden flex-1 md:block" />
        {api && <Feedback api={api} className={cn(ITEM, "max-md:hidden")} />}
        <Item {...PROFILE} />
      </nav>
      <main className={cn("grid w-full justify-items-center px-4 py-6 md:p-12", className)}>
        {children}
      </main>
    </div>
  );
}
