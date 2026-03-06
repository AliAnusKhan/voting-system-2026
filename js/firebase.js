const firebaseConfig = {
  apiKey: "AIzaSyD87aDICwAhiBpWRloiY8fv12JAaALOup0",
  authDomain: "voting-system-2bffe.firebaseapp.com",
  projectId: "voting-system-2bffe",
  storageBucket: "voting-system-2bffe.firebasestorage.app",
  messagingSenderId: "595349211535",
  appId: "1:595349211535:web:2ddbe7ba778f54de60a3fa",
  measurementId: "G-2P4HFTZ4G3"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();