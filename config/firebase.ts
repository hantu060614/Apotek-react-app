import { getApp, getApps, initializeApp } from 'firebase/app';
import { getFirestore, initializeFirestore, setLogLevel } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAYppBEhpjxW_nsJBJjLnINXCUhraU3ARc',
  authDomain: 'dbapotek-5f775.firebaseapp.com',
  projectId: 'dbapotek-5f775',
  storageBucket: 'dbapotek-5f775.firebasestorage.app',
  messagingSenderId: '540861786841',
  appId: '1:540861786841:web:6e2749d2be6d39bff0acc8',
  measurementId: 'G-9XNQ1WNPNX',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

setLogLevel('silent');

const db = (() => {
  try {
    return initializeFirestore(app, {
      experimentalForceLongPolling: true,
    });
  } catch {
    return getFirestore(app);
  }
})();

export { app, db };
