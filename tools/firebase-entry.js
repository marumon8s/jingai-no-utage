export { initializeApp } from "firebase/app";
export { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithCredential, signInWithRedirect, getRedirectResult, signOut, connectAuthEmulator } from "firebase/auth";
export { initializeFirestore, doc, getDoc, setDoc, deleteDoc, collection, query, where, orderBy, limit, getDocs, connectFirestoreEmulator } from "firebase/firestore/lite";
