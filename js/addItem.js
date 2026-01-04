import { db, auth } from '../firebase.js';
import { addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const form = document.getElementById('addItemForm');
const submitBtn = document.getElementById('submitBtn');
const fileInput = document.getElementById('itemImage');

onAuthStateChanged(auth, (user) => {
    if (!user) {
        alert("Please login to list items.");
        window.location.href = 'login.html';
    }
});

document.getElementById('logoutBtn')?.addEventListener('click', () => {
    signOut(auth).then(() => window.location.href = 'landing.html');
});


const processImage = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                const MAX_SIDE = 800;
                if (width > height) {
                    if (width > MAX_SIDE) {
                        height *= MAX_SIDE / width;
                        width = MAX_SIDE;
                    }
                } else {
                    if (height > MAX_SIDE) {
                        width *= MAX_SIDE / height;
                        height = MAX_SIDE;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
            
                const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6);
                resolve(compressedBase64);
            };
        };
        reader.onerror = (e) => reject(e);
    });
};


if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!fileInput.files[0]) {
            alert("Please select a photo.");
            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerText = "Optimizing & Posting...";

        try {
            const finalImageBase64 = await processImage(fileInput.files[0]);

            const itemData = {
                title: document.getElementById('title').value.trim(), 
                category: document.getElementById('category').value,
                price: parseFloat(document.getElementById('price').value),
                condition: document.querySelector('input[name="condition"]:checked')?.value || "Used",
                description: document.getElementById('description').value.trim(),
                image: finalImageBase64, 
                sellerId: auth.currentUser.uid,
                sellerName: auth.currentUser.displayName || "DYP Student",
                createdAt: serverTimestamp(),
                status: 'available' 
            };

            await addDoc(collection(db, "items"), itemData);

            alert("Item Listed Successfully! 🚀");
            window.location.href = "index.html";

        } catch (error) {
            console.error("Post Error:", error);
            alert("Error posting item. Check if the image is too large.");
            submitBtn.disabled = false;
            submitBtn.innerText = "🚀 Post My Listing";
        }
    });
}