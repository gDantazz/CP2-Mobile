import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAa0eJSX6dMFhnXwY8vIgUKQCK0-xWlsms",
  authDomain: "fir-auth-3f609.firebaseapp.com",
  projectId: "fir-auth-3f609",
  storageBucket: "fir-auth-3f609.firebasestorage.app",
  messagingSenderId: "349133747419",
  appId: "1:349133747419:web:121f4681fdf5d48f21c8fe",
  measurementId: "G-C3ER5KY3H1",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
