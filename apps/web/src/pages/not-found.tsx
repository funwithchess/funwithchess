import { buttonVariants } from "@chess/ui/components/button";
import { Link } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { useEffect, useState } from "react";
import { InLanguage } from "../i18n/in-language.tsx";
import { openLanguage, t } from "../i18n/language.ts";
import { Layout } from "../parts/layout.tsx";
import { PageState } from "../parts/page-state.tsx";

function NotFound(): ReactElement {
  return (
    <Layout>
      <PageState isError scene="erro-casa" text={t().notFound.text} title={t().notFound.title}>
        <Link className={buttonVariants()} to="/app">
          {t().common.backHome}
        </Link>
      </PageState>
    </Layout>
  );
}

/** Outside the app nothing has opened the language yet, and the server cannot know it. */
export function NotFoundPage(): ReactElement | null {
  const [isOpen, setOpen] = useState(false);
  useEffect(() => {
    void openLanguage().then(() => {
      setOpen(true);
    });
  }, []);
  return isOpen ? (
    <InLanguage>
      <NotFound />
    </InLanguage>
  ) : null;
}
