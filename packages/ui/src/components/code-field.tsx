import { OTPField } from "@base-ui/react/otp-field";
import type { ReactElement } from "react";
import { useId } from "react";
import { useLabels } from "./labels.tsx";

const LENGTH = 6;
const PLACES = Array.from({ length: LENGTH }, (_, i) => i + 1);

/** Six boxes for a code. It accepts paste and the phone's own suggestion. */
export function CodeField({
  describedBy,
  isDisabled,
  isWrong,
  onChange,
  onComplete,
  value,
}: {
  describedBy: string;
  isDisabled: boolean;
  isWrong: boolean;
  onChange: (code: string) => void;
  onComplete: (code: string) => void;
  value: string;
}): ReactElement {
  const id = useId();
  const labels = useLabels();
  return (
    <>
      <label className="sr-only" htmlFor={id}>
        {labels.code}
      </label>
      <OTPField.Root
        id={id}
        aria-describedby={describedBy}
        className="grid grid-cols-6 gap-2"
        disabled={isDisabled}
        length={LENGTH}
        onValueChange={onChange}
        onValueComplete={onComplete}
        value={value}
      >
        {PLACES.map((place) => (
          <OTPField.Input
            aria-invalid={isWrong}
            aria-label={place === 1 ? undefined : labels.digit(place, LENGTH)}
            autoFocus={place === 1}
            className="h-16 min-w-0 rounded-md border-2 border-border bg-card text-center text-2xl font-bold focus:border-foreground focus:outline-none disabled:opacity-60 aria-invalid:border-destructive"
            key={place}
          />
        ))}
      </OTPField.Root>
    </>
  );
}
