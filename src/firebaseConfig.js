import { initializeApp } from "firebase/app";
import { getFirestore, serverTimestamp } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyBtigRrX_r1QvlvLfd11JzMYy98cA-r1sk",
    authDomain: "appmensagens-796a9.firebaseapp.com",
    projectId: "appmensagens-796a9",
    storageBucket: "appmensagens-796a9.firebasestorage.app",
    messagingSenderId: "375372882774",
    appId: "1:375372882774:web:d50043fff67699b8b6acf7",
    measurementId: "G-MPWMQEYG1R"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { db, auth, storage, serverTimestamp };