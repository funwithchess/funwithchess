import { useQuery } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { countryFrom, countryQuery } from "../lib/countries.ts";

/** Keeps its place while it loads, so the row never moves. Without a country it stays empty. */
export function Flag({ username }: { username: string }): ReactElement {
  const { data: code } = useQuery(countryQuery(username));
  const country = code ? countryFrom(code) : null;
  return (
    <span className="inline-block h-3.75 w-5 flex-none">
      {country && (
        <img
          alt={country.name}
          className="size-full animate-rise rounded-[2px] outline-1 -outline-offset-1 outline-foreground/15"
          height="15"
          src={country.flag}
          title={country.name}
          width="20"
        />
      )}
    </span>
  );
}
