import { auth, db } from '../firebase.js';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    updateProfile 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const authForm = document.getElementById('authForm');
const submitBtn = authForm.querySelector('button[type="submit"]');

authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const originalBtnText = submitBtn.innerText;
    submitBtn.disabled = true;
    submitBtn.innerText = "Authenticating...";

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const isSignup = document.getElementById('signup-fields').style.display !== 'none';

    try {
        if (isSignup) {
            const name = document.getElementById('name').value;
            const prn = document.getElementById('prn').value;

            if (prn.length < 8) throw new Error("Please enter a valid PRN number.");
            if (!name) throw new Error("Full name is required.");

            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;


            await updateProfile(user, { displayName: name });

            
            await setDoc(doc(db, "users", user.uid), {
                name: name,
                email: email,
                prn: prn,
                joinedAt: new Date().toISOString(),
                role: 'student'
            });

        } else {
           
            await signInWithEmailAndPassword(auth, email, password);
        }

        
        const intent = localStorage.getItem('dyp_intent');
        
        
        setTimeout(() => {
            if (intent === 'sell') {
                window.location.href = 'add-item.html';
            } else {
                window.location.href = 'index.html';
            }
        }, 500);

    } catch (error) {

        console.error("Auth Error:", error.code);
        alert(getFriendlyErrorMessage(error.code, error.message));
        
        submitBtn.disabled = false;
        submitBtn.innerText = originalBtnText;
    }
});


function getFriendlyErrorMessage(code, originalMsg) {
    switch (code) {
        case 'auth/email-already-in-use':
            return "This email is already registered. Try logging in!";
        case 'auth/invalid-email':
            return "Please enter a valid campus email address.";
        case 'auth/weak-password':
            return "Password is too weak. Try at least 6 characters.";
        case 'auth/user-not-found':
            return "No account found with this email.";
        case 'auth/wrong-password':
            return "Incorrect password. Please try again.";
        default:
            return originalMsg;
    }
}