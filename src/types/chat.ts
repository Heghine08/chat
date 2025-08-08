// src/types/chat.ts
export type UserProfile = {
  uid: string;
  email?: string;
  displayName?: string | null;
  photoURL?: string | null;
  lastSeen?: any;
};

export type Message = {
  id?: string;
  senderId: string;
  text?: string;
  createdAt?: any;
  readBy?: Record<string, boolean>;
  attachmentURL?: string | null;
  attachmentName?: string | null;
};

export type Chat = {
  id?: string;
  participants: string[]; // uids
  lastMessage?: string;
  updatedAt?: any;
};
    