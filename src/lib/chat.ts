/** How conversations are laid out and how "typing" is timed. */
import type { Message } from "./secure/types";

/** A name and time are shown again after this much quiet. */
export const HEADER_GAP = 5 * 60 * 1000;
/** A writer says so at most this often… */
export const TYPING_EVERY = 3000;
/** …and is forgotten this long after they last did. */
export const TYPING_LIFE = 5000;

/** Offered beside the message box; a keyboard's own emoji work too. */
export const EMOJI = [..."😀😁😂🤣😊😍😘😎🤔😢😭😡👍👎👏🙏💪👌🤝❤💔🎉🎂🌺🌸🌼🪔🔔🕉📿🍚🍬☀🌙⭐🔥✨✅❓❗"];

/** What someone is called; accounts from before names have only a username. */
export const nameOf = (person: { username: string; full_name?: string }) => person.full_name || person.username;

type Timed = Pick<Message, "senderUserId" | "sentAt">;

export const showsHeader = (previous: Timed | undefined, message: Timed) =>
  !previous ||
  previous.senderUserId !== message.senderUserId ||
  Date.parse(message.sentAt) - Date.parse(previous.sentAt) > HEADER_GAP;
