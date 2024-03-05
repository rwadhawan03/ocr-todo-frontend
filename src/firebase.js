import { initializeApp } from "firebase/app";
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyByZmIGskdLK1IacC0gVj43_1MLm4rWwU4",
    authDomain: "to-do-list-2b88f.firebaseapp.com",
    projectId: "to-do-list-2b88f",
    storageBucket: "to-do-list-2b88f.appspot.com",
    messagingSenderId: "98485019628",
    appId: "1:98485019628:web:d5eef5e08cff0ef15416c9",
    measurementId: "G-TXW2TNG5E2"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);
export { db }