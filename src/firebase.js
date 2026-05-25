import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyAPhqNjsseGjwW2TD_Egfp6ddwfZxq58xk",
  authDomain: "project1-52cbf.firebaseapp.com",
  projectId: "project1-52cbf",
  storageBucket: "project1-52cbf.firebasestorage.app",
  messagingSenderId: "61851505967",
  appId: "1:61851505967:web:805cd9d8759dc2760c3dda",
  databaseURL: "https://meetsync-7a053-default-rtdb.firebaseio.com"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
