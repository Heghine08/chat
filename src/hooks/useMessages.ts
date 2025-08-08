// src/hooks/useMessages.ts
import { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import type { Message } from "../types/chat";

export default function useMessages(chatId?: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  useEffect(() => {
    if (!chatId) { setMessages([]); return; }
    const q = query(collection(db, "chats", chatId, "messages"), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, snap => {
      const msgs = snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
      setMessages(msgs);
    });
    return () => unsub();
  }, [chatId]);
  return messages;
}
