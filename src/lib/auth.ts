import { signInWithPopup, signOut } from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { auth, db, provider } from "./firebase";

/**
 * Opens the Google sign-in popup and makes sure the user has a `users/{uid}`
 * document. Returns the user and whether this was their first sign-in.
 */
export async function signInWithGoogle() {
  const { user } = await signInWithPopup(auth, provider);
  const userRef = doc(db, "users", user.uid);
  const now = new Date().toISOString();
  const isNewUser = !(await getDoc(userRef)).exists();

  if (isNewUser) {
    await setDoc(userRef, {
      displayName: user.displayName,
      email: user.email,
      photoURL: user.photoURL,
      createdAt: now,
      lastLogin: now,
      isPro: false,
      products: [],
    });
  } else {
    await updateDoc(userRef, { lastLogin: now });
  }

  return { user, isNewUser };
}

export function signOutUser() {
  return signOut(auth);
}
