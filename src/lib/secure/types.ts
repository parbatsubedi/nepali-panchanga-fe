export type User = { id: string; username: string; phone?: string; email?: string; identity_key: string };

export type Device = {
  id: string;
  user_id: string;
  name: string;
  signing_key: string;
  dh_key: string;
  identity_signature: string | null;
  status: "pending" | "active" | "revoked";
};

export type Kind = "direct" | "group" | "puja";
export type Role = "host" | "cohost" | "member";

export type Conversation = { id: string; kind: Kind; epoch: number; roster_version: number; role: Role };

export type Member = {
  user_id: string;
  username: string;
  full_name?: string;
  initials?: string;
  role: Role;
  identity_key: string;
  identity_version: number;
  devices: Device[] | null;
};

export type Roster = Conversation & { members: Member[] };

export type Contact = { user_id: string; username: string; full_name?: string; initials?: string; status: "accepted" | "incoming" | "outgoing" };
export type Group = { id: string; name: string; initials?: string; role: Role };
export type Puja = {
  id: string;
  title: string;
  starts_at: string;
  status: "scheduled" | "live" | "ended";
  role: Role;
  attendees_can_publish: boolean;
};

export type Call = { id: string; conversation_id: string; video: boolean; started_by: string };
export type Ticket = { call: Call; url: string; token: string; can_publish: boolean; epoch: number };

export type Envelope = {
  message_id: string;
  conversation_id: string;
  sender_user_id: string;
  sender_device_id: string;
  kind: "message" | "key";
  epoch: number;
  ciphertext: string;
  created_at: string;
};

/** A message as kept in this browser's history. */
export type Message = {
  id: string;
  conversationId: string;
  senderUserId: string;
  senderName: string;
  text: string;
  sentAt: string;
  mine: boolean;
  /** Set when it could not be decrypted. */
  failed?: boolean;
};
