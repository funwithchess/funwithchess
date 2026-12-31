import { Button } from "@chess/ui/components/button";
import { Dialog } from "@chess/ui/components/dialog";
import { Icon, Piece, Scene } from "@chess/ui/components/drawing";
import { useMutation } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { useState } from "react";
import { t } from "../i18n/language.ts";
import type { Api } from "../lib/api.ts";

const KINDS = [
  { icon: "ideia", id: "idea" },
  { icon: "problema", id: "problem" },
  { icon: "gostei", id: "praise" },
] as const;
const MAX_LENGTH = 2000;

type Kind = (typeof KINDS)[number]["id"];

function Sent({ onClose }: { onClose: () => void }): ReactElement {
  const { back, sentText, thanks } = t().feedback;
  return (
    <div className="grid justify-items-center gap-2 py-8 text-center text-success-foreground">
      <div className="relative mb-4">
        <Piece className="size-32 animate-rise" color="w" type="p" />
        <Icon className="absolute -top-3 -right-8 size-18" name="acerto" playing="arrive" />
      </div>
      <p className="text-4xl font-bold" role="status">
        {thanks}
      </p>
      <p className="text-lg">{sentText}</p>
      <Button className="mt-4" onClick={onClose} variant="outline">
        {back}
      </Button>
    </div>
  );
}

function State({
  scene,
  text,
  title,
}: {
  scene: "carregar-feedback" | "erro-feedback";
  text: string;
  title: string;
}): ReactElement {
  return (
    <div className="grid justify-items-center gap-2 text-center" role="status">
      <Scene className="size-36" name={scene} />
      <p className="text-[22px]/7 font-bold">{title}</p>
      <p className="text-muted-foreground">{text}</p>
    </div>
  );
}

function Form({ api, onClose }: { api: Api; onClose: () => void }): ReactElement {
  const text = t().feedback;
  const [kind, setKind] = useState<Kind>("idea");
  const [message, setMessage] = useState("");
  const { isError, isPending, isSuccess, mutate, reset } = useMutation({
    mutationFn: () => api.feedback.send.mutate({ kind, text: message }),
  });
  if (isSuccess) {
    return (
      <Dialog className="bg-success" isTitleHidden onClose={onClose} open title={text.sent}>
        <Sent onClose={onClose} />
      </Dialog>
    );
  }
  if (isPending) {
    return (
      <Dialog onClose={onClose} open title={text.name}>
        <State scene="carregar-feedback" text={text.sendingText} title={text.sending} />
      </Dialog>
    );
  }
  if (isError) {
    return (
      <Dialog onClose={onClose} open title={text.name}>
        <State scene="erro-feedback" text={text.failedText} title={text.failedTitle} />
        <Button
          onClick={() => {
            mutate();
          }}
        >
          {text.sendAgain}
        </Button>
        <Button onClick={reset} variant="outline">
          {text.backToText}
        </Button>
      </Dialog>
    );
  }
  return (
    <Dialog onClose={onClose} open title={text.title}>
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          mutate();
        }}
      >
        <fieldset className="grid grid-cols-3 gap-2">
          <legend className="sr-only">{text.subject}</legend>
          {KINDS.map(({ icon, id }) => (
            <label
              className="grid cursor-pointer content-start justify-items-center gap-1 rounded-md border-2 border-border px-1 py-3 text-center font-semibold hover:border-muted-foreground has-checked:border-foreground has-checked:bg-secondary has-focus-visible:outline-3 has-focus-visible:outline-offset-3"
              key={id}
            >
              <input
                checked={kind === id}
                className="sr-only"
                name="kind"
                onChange={() => {
                  setKind(id);
                }}
                type="radio"
              />
              <Icon className={kind === id ? "size-14 drawing-active" : "size-14"} name={icon} />
              {text.kinds[id]}
            </label>
          ))}
        </fieldset>
        <textarea
          aria-label={text.label}
          className="min-h-40 rounded-md border-2 border-border p-4 focus:border-foreground focus:outline-none"
          maxLength={MAX_LENGTH}
          onChange={(event) => {
            setMessage(event.target.value);
          }}
          placeholder={text.placeholder}
          required
          value={message}
        />
        <Button disabled={!message.trim()} type="submit">
          {text.send}
        </Button>
        <p className="text-sm text-muted-foreground">{text.anonymous}</p>
      </form>
    </Dialog>
  );
}

/** A button for the menu that opens over whatever the person is looking at. */
export function Feedback({ api, className }: { api: Api; className: string }): ReactElement {
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <button
        className={className}
        onClick={() => {
          setOpen(true);
        }}
        type="button"
      >
        <Icon className="size-7" name="feedback" />
        {t().feedback.name}
      </button>
      {isOpen && (
        <Form
          api={api}
          onClose={() => {
            setOpen(false);
          }}
        />
      )}
    </>
  );
}
