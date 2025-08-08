// src/lib/chatService.ts
import { db, storage, serverTimestamp } from "../firebase";
import {
  collection,
  doc,
  setDoc,
  addDoc,
  query,
  where,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

/** Փնտրում է օգտվող՝ email-ով */
export async function getUserByEmail(email: string) {
  const q = query(collection(db, "users"), where("email", "==", email));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { uid: d.id, ...(d.data() as any) };
}

/** Ստանում կամ ստեղծում 1:1 chat */
export async function getOrCreateDirectChat(uidA: string, uidB: string) {
  const participants = [uidA, uidB].sort();
  const q = query(collection(db, "chats"), where("participants", "array-contains", participants[0]));
  const snap = await getDocs(q);
  for (const d of snap.docs) {
    const data = d.data() as any;
    const arr = data.participants as string[];
    if (arr.length === 2 && arr.sort().join("|") === participants.join("|")) {
      return { id: d.id, ...data };
    }
  }
  const newChatRef = doc(collection(db, "chats"));
  await setDoc(newChatRef, {
    participants,
    lastMessage: "",
    updatedAt: serverTimestamp(),
  });
  return { id: newChatRef.id, participants };
}

/** Ուղարկում է message (optional՝ ֆայլ) */
export async function sendMessage(chatId: string, senderId: string, text?: string, file?: File) {
  let attachmentURL: string | null = null;
  let attachmentName: string | null = null;

  if (file) {
    const storageRef = ref(storage, `chat_attachments/${chatId}/${Date.now()}_${file.name}`);
    await uploadBytes(storageRef, file);
    attachmentURL = await getDownloadURL(storageRef);
    attachmentName = file.name;
  }

  await addDoc(collection(db, "chats", chatId, "messages"), {
    senderId,
    text: text || "",
    createdAt: serverTimestamp(),
    readBy: { [senderId]: true },
    attachmentURL,
    attachmentName,
  });

  await updateDoc(doc(db, "chats", chatId), {
    lastMessage: text ? text : (attachmentName ? `Attachment: ${attachmentName}` : ""),
    updatedAt: serverTimestamp(),
  });
}
