import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBqFaxdf08GTZgOhbthHOl3UmIyO-2E05c",
  authDomain: "karident-35a1e.firebaseapp.com",
  projectId: "karident-35a1e",
  storageBucket: "karident-35a1e.firebasestorage.app",
  messagingSenderId: "206859156551",
  appId: "1:206859156551:web:f939ddcc4f227ff7ac0562"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;