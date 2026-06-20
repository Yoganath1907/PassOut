import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyD5URDcmPp4hGK5_A8TkIkZp9DdQ1VBkN0",
    authDomain: "passout-25ddd.firebaseapp.com",
    projectId: "passout-25ddd",
    storageBucket: "passout-25ddd.firebasestorage.app",
    messagingSenderId: "6867893383",
    appId: "1:6867893383:web:fd8a281e471777c0d04c22"
    };


const app = initializeApp(firebaseConfig);
const baseUrl = window.location.origin
const auth = getAuth(app);
auth.languageCode = 'en';
const provider = new GoogleAuthProvider();

const loginButton = document.getElementById("login-btn");
loginButton.addEventListener("click", () => {
    const auth = getAuth();
    signInWithPopup(auth, provider)
    .then((result) => {
        const credential = GoogleAuthProvider.credentialFromResult(result);
        const token = credential.accessToken;
        const user = result.user;
        console.log(user);
        console.log(credential);

        //const admins = process.env.ADMINS?.split(',') || [];
        //const verifiers = process.env.VERIFIERS?.split(',') || [];

        fetch(`${baseUrl}/api/roles`)
            .then(res => res.json())
            .then(({ admins, verifiers }) => {
                const userEmail = user.email;
                const userName = user.displayName;

                if (admins.includes(userEmail)) {
                window.location.href = "admin.html";
                }
                else if (verifiers.includes(userEmail)) {
                    window.location.href = "verifier.html";
                }
                else if (userEmail.endsWith("ritchennai.edu.in")) {
                    localStorage.setItem("userEmail", userEmail);
                    localStorage.setItem("userName", userName);
                    console.log(user);
                    window.location.href = "student.html";
                }
                else {
                    alert("Unauthorized");
                }});

        
    }).catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        const email = error.customData.email;
        const credential = GoogleAuthProvider.credentialFromError(error);
    });
})

