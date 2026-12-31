import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { useEffect, useState } from "react";
import { InLanguage } from "../../i18n/in-language.tsx";
import { accountQuery, startSync } from "../../lib/account.ts";

function Sync(): null {
  const { data: account } = useQuery(accountQuery);
  const id = account?.id;
  useEffect(() => (id ? startSync(id) : undefined), [id]);
  return null;
}

function App(): ReactElement {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Sync />
      <InLanguage>
        <Outlet />
      </InLanguage>
    </QueryClientProvider>
  );
}

/** Lessons live in the browser, so the server only sends an empty page here. */
export const Route = createFileRoute("/app")({
  beforeLoad: async () => {
    const { openLanguage } = await import("../../i18n/language.ts");
    await openLanguage();
  },
  component: App,
  head: () => ({ meta: [{ content: "noindex", name: "robots" }] }),
  ssr: false,
});
