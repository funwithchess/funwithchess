import { LabelsProvider } from "@chess/ui/components/labels";
import type { ReactElement, ReactNode } from "react";
import { Fragment, useLayoutEffect } from "react";
import { t, useLanguage } from "./language.ts";

/** A change of language draws everything again, so no old sentence stays behind. */
export function InLanguage({ children }: { children: ReactNode }): ReactElement {
  const language = useLanguage();
  useLayoutEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  return (
    <LabelsProvider value={t().ui}>
      <Fragment key={language}>{children}</Fragment>
    </LabelsProvider>
  );
}
