import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, setDoc, serverTimestamp } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// CRITICAL: Must use firestoreDatabaseId from the config
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Provider setup
export const googleProvider = new GoogleAuthProvider();

// Secondary app setup for admin user creation without logging out main user
const secondaryApp = initializeApp(firebaseConfig, "SecondaryApp");
const secondaryAuth = getAuth(secondaryApp);
import { createUserWithEmailAndPassword } from 'firebase/auth';

export const createNewUser = async (email: string, pass: string) => {
  return await createUserWithEmailAndPassword(secondaryAuth, email, pass);
};

export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    // After login, see if user exists, if not, create them
    const user = result.user;
    const userDocRef = doc(db, 'users', user.uid);
    try {
      const existingUser = await getDocFromServer(userDocRef);
      if (!existingUser.exists()) {
        if (user.email?.toLowerCase() === 'karamveer013@gmail.com') {
          await setDoc(userDocRef, {
            role: 'admin',
            name: user.displayName || 'Karamveer',
            email: user.email,
            createdAt: serverTimestamp(),
          });
        }
      }
    } catch (e) {
      console.error("Error creating user document", e);
    }
    return result.user;
  } catch (error: any) {
    if (error?.code === 'auth/popup-closed-by-user') {
      console.log('Login popup closed by user.');
      return null;
    }
    console.error("Login failed", error);
    throw error;
  }
};

export const loginWithEmail = async (email: string, pass: string) => {
  return await signInWithEmailAndPassword(auth, email, pass);
};

export const logout = () => signOut(auth);

// Connection test
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'metadata', 'connection_test'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();
