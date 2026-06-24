import { useEffect, useState } from 'react';
import {
  collection, addDoc, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp,
} from 'firebase/firestore';
import { db, firebaseConfigured } from '../firebase';

const COLLECTION = 'concepts';

export function useConcepts() {
  const [concepts, setConcepts] = useState([]);
  const [loading, setLoading] = useState(firebaseConfigured);

  useEffect(() => {
    if (!firebaseConfigured) return;
    const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setConcepts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, []);

  return { concepts, loading };
}

export async function addConcept(data) {
  await addDoc(collection(db, COLLECTION), { ...data, createdAt: serverTimestamp() });
}

export async function removeConcept(id) {
  await deleteDoc(doc(db, COLLECTION, id));
}
