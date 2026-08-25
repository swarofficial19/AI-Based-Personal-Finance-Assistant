import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut as fbSignOut, 
  onAuthStateChanged, 
  User
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDocFromServer,
  Firestore 
} from 'firebase/firestore';
import firebaseConfigData from '../firebase-applet-config.json';

// Default configuration with static import
export const firebaseConfig = {
  apiKey: firebaseConfigData.apiKey || "AIzaSyDGfJqWDbmlj9z8fQCFZcJqewgnsjhiyE0",
  authDomain: firebaseConfigData.authDomain || "mythic-data-jzp2g.firebaseapp.com",
  projectId: firebaseConfigData.projectId || "mythic-data-jzp2g",
  storageBucket: firebaseConfigData.storageBucket || "mythic-data-jzp2g.firebasestorage.app",
  messagingSenderId: firebaseConfigData.messagingSenderId || "667414841557",
  appId: firebaseConfigData.appId || "1:667414841557:web:57ca87c0d5e43e3f5bfa5c",
  firestoreDatabaseId: firebaseConfigData.firestoreDatabaseId || "ai-studio-74b3e9ee-2d9a-4070-8a3a-277b4cc3a99f"
};

// Initialize Firebase App
const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Initialize Firestore
export const db: Firestore = firebaseConfig.firestoreDatabaseId 
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// Connection test as required by Firebase skill
export async function testFirebaseConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log('Firebase connection confirmed.');
  } catch (error: any) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client is offline or network restricted.');
    }
  }
}

testFirebaseConnection();

export { 
  signInWithPopup, 
  fbSignOut, 
  onAuthStateChanged, 
  type User
};
