import { Dialog as Primitive } from "@base-ui/react/dialog";
import { cn } from "cn";
import type { ReactElement, ReactNode } from "react";
import { buttonVariants } from "./button.tsx";
import { useLabels } from "./labels.tsx";

/** Opens over the page. The title is always read, even when only the drawing shows it. */
export function Dialog({
  children,
  className,
  isTitleHidden = false,
  onClose,
  open,
  title,
}: {
  children: ReactNode;
  className?: string;
  isTitleHidden?: boolean;
  onClose: () => void;
  open: boolean;
  title: string;
}): ReactElement {
  const labels = useLabels();
  return (
    <Primitive.Root
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onClose();
        }
      }}
      open={open}
    >
      <Primitive.Portal>
        <Primitive.Backdrop className="fixed inset-0 z-3 bg-ink/60 dark:bg-black/70 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Primitive.Popup
          className={cn(
            "fixed top-1/2 left-1/2 z-4 grid max-h-[calc(100dvh-24px)] w-[min(480px,calc(100vw-24px))] -translate-1/2 gap-4 overflow-auto rounded-lg bg-card p-6 outline-none transition-[opacity,scale] duration-200 ease-out data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
            className,
          )}
        >
          <div
            className={cn("flex items-center justify-between gap-4", isTitleHidden && "sr-only")}
          >
            <Primitive.Title>{title}</Primitive.Title>
            <Primitive.Close
              aria-label={labels.close}
              className={buttonVariants({ className: "size-11 min-h-11 px-0", variant: "ghost" })}
            >
              <svg
                aria-hidden
                height="24"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2.5"
                viewBox="0 0 24 24"
                width="24"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </Primitive.Close>
          </div>
          {children}
        </Primitive.Popup>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
