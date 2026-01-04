import { auth, db } from '../firebase.js';
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

  
    document.getElementById('user-name').innerText = user.displayName || "DYP Student";
    document.getElementById('user-email').innerText = user.email;


    try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
            const data = userDoc.data();
            document.getElementById('user-prn').innerText = `PRN: ${data.prn}`;
        }
    } catch (error) {
        console.error("Error loading profile:", error);
    }
});

const logout = () => {
    signOut(auth).then(() => window.location.href = 'landing.html');
};

document.getElementById('logoutBtn')?.addEventListener('click', logout);
document.getElementById('dangerLogout')?.addEventListener('click', logout);