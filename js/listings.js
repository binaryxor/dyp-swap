import { db, auth } from '../firebase.js';
import { collection, query, where, getDocs, doc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";


document.getElementById('logoutBtn')?.addEventListener('click', () => {
    signOut(auth).then(() => window.location.href = 'landing.html');
});

onAuthStateChanged(auth, (user) => {
    if (!user) {
        window.location.href = 'login.html';
    } else {
        loadUserItems(user.uid);
    }
});

async function loadUserItems(uid) {
 
    const grid = document.getElementById('myListingsGrid');
    const emptyState = document.getElementById('emptyState');
    const activeCountDisp = document.getElementById('active-count');
    const soldCountDisp = document.getElementById('sold-count');

    if (!grid) {
        console.error("CRITICAL: Element #myListingsGrid not found in HTML!");
        return;
    }

    try {
      
        const q = query(collection(db, "items"), where("sellerId", "==", uid));
        const snapshot = await getDocs(q);
        
        if (snapshot.empty) {
            grid.style.display = 'none';
            if (emptyState) emptyState.style.display = 'block';
            return;
        }

        if (emptyState) emptyState.style.display = 'none';
        grid.style.display = 'grid';
        grid.innerHTML = ''; 
        
        let active = 0;
        let sold = 0;

        snapshot.forEach((docSnap) => {
            const item = docSnap.data();
            const id = docSnap.id;
            const isSold = item.status === 'sold';
            
            if(!isSold) active++; else sold++;

        
            grid.innerHTML += `
                <div class="listing-card">
                    <div style="height: 180px; position: relative;">
                        <img src="${item.image}" style="width: 100%; height: 100%; object-fit: cover; opacity: ${isSold ? '0.5' : '1'};">
                        <span class="status-pill ${item.status || 'available'}">${item.status || 'available'}</span>
                    </div>
                    <div style="padding: 1.2rem;">
                        <h4 style="color: var(--primary); font-size: 1.1rem; margin-bottom: 0.5rem;">${item.title}</h4>
                        <p style="font-weight: 800; color: #333;">₹${item.price}</p>
                    </div>
                    <div class="action-area">
                        ${!isSold ? 
                            `<button class="btn" style="background: #10b981; color: white; font-size: 0.8rem;" onclick="markSold('${id}')">Mark Sold</button>` : 
                            `<button class="btn" style="background: #eee; color: #666; font-size: 0.8rem;" disabled>Already Sold</button>`
                        }
                        <button class="btn" style="background: #fff; border: 1.5px solid #ff4444; color: #ff4444; font-size: 0.8rem;" onclick="removeAd('${id}')">Delete</button>
                    </div>
                </div>
            `;
        });

        if (activeCountDisp) activeCountDisp.innerText = active;
        if (soldCountDisp) soldCountDisp.innerText = sold;

    } catch (error) {
        console.error("Error loading listings:", error);
    }
}


window.markSold = async (id) => {
    if(confirm("Mark as sold? This boosts your campus sustainability score!")) {
        await updateDoc(doc(db, "items", id), { status: 'sold' });
        location.reload();
    }
};

window.removeAd = async (id) => {
    if(confirm("Are you sure you want to delete this listing permanently?")) {
        await deleteDoc(doc(db, "items", id));
        location.reload();
    }
};