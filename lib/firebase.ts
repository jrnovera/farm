import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApps, initializeApp } from 'firebase/app';
// @ts-ignore – getReactNativePersistence exists at runtime in firebase/auth
import { getAuth, getReactNativePersistence, initializeAuth, type Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCXNTJgp_Zggq32qJy4zk_7c0iVwPEdExY",
  authDomain: "realestate-55fa5.firebaseapp.com",
  projectId: "realestate-55fa5",
  storageBucket: "realestate-55fa5.firebasestorage.app",
  messagingSenderId: "706657045940",
  appId: "1:706657045940:web:9634b1d1720f7459a776e1",
  measurementId: "G-RD7SJ6LZRL"
};

const firebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

// Guard: try initializeAuth first; on hot-reload it throws so fall back to getAuth
let auth: Auth;
try {
  auth = initializeAuth(firebaseApp, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch {
  auth = getAuth(firebaseApp);
}

const db = getFirestore(firebaseApp);
const storage = getStorage(firebaseApp);

export { auth, db, firebaseConfig, storage };

