/**
 * Language-neutral messages.
 *
 * The English source text is the message id, so services in `src/lib` can
 * describe a message without knowing the UI language. The UI translates it at
 * render time, which means results already on screen follow a language switch.
 */
import type { MessageId } from "./km";

export type MessageParam = string | number | Message | { durationSec: number };

export interface Message {
  id: string;
  params?: Record<string, MessageParam>;
}

/** Create a message whose id is checked against the Khmer catalogue. */
export function msg(id: MessageId, params?: Message["params"]): Message {
  return params ? { id, params } : { id };
}

/** Wrap a duration so it is formatted with the units of the active language. */
export const duration = (seconds: number) => ({ durationSec: seconds });

/** Show several messages one after another. */
export function joinMessages(messages: Message[]): Message {
  const params = Object.fromEntries(messages.map((m, i) => [`m${i}`, m]));
  return { id: messages.map((_, i) => `{m${i}}`).join(" "), params };
}
