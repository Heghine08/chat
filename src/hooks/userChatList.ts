// src/hooks/useChatList.ts
import { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import type { Chat } from "../types/chat";

export default function useChatList(uid?: string) {
  const [chats, setChats] = useState<Chat[]>([]);
  useEffect(() => {
    if (!uid) { setChats([]); return; }
    const q = query(collection(db, "chats"), where("participants", "array-contains", uid), orderBy("updatedAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const arr = snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
      setChats(arr);
    });
    return () => unsub();
  }, [uid]);
  return chats;
}
        