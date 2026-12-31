export interface Mail {
  html?: string;
  subject: string;
  text: string;
  to: string;
}

export interface Envelope extends Mail {
  from: string;
  /** The same on every attempt, so a provider that supports it never delivers twice. */
  id: string;
}

/** All a mail service has to do. Nothing outside this folder knows which one is in use. */
export interface MailProvider {
  /** Resolves once the service accepts the mail. Rejects with a `MailError`. */
  send: (envelope: Envelope) => Promise<void>;
}

/** Never carries the address or the text of the mail, so it is safe to log. */
export class MailError extends Error {
  /** Worth another attempt in a moment. */
  readonly isTemporary: boolean;

  constructor(message: string, isTemporary: boolean) {
    super(message);
    this.name = "MailError";
    this.isTemporary = isTemporary;
  }
}
