import { Switch as Primitive } from "@base-ui/react/switch";
import type { ReactElement } from "react";

export function Switch({
  isDisabled,
  isOn,
  label,
  onChange,
}: {
  isDisabled?: boolean;
  isOn: boolean;
  label: string;
  onChange: (isOn: boolean) => void;
}): ReactElement {
  return (
    <Primitive.Root
      aria-label={label}
      checked={isOn}
      className="relative flex h-8 w-14 flex-none items-center cursor-pointer rounded-full bg-track transition-colors before:absolute before:-inset-1.5 disabled:opacity-40 data-checked:bg-success"
      disabled={isDisabled}
      onCheckedChange={onChange}
    >
      <Primitive.Thumb className="block size-6 translate-x-1 rounded-full bg-white transition-transform duration-200 ease-spring data-checked:translate-x-7" />
    </Primitive.Root>
  );
}
