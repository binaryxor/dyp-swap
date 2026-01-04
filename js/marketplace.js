import { db } from "../firebase.js";
import { collection, query, getDocs, where } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";


const grid = document.getElementById('itemsGrid');
const noResults = document.getElementById('noResults');
const searchBar = document.getElementById('searchBar');
const categoryButtons = document.querySelectorAll('.pill');

let allItems = []; // Local cache for fast filtering

/**
 * Fetches available items from Firestore
 */
async function loadMarketplace() {
    if (!grid) return;

    try {
        
        const q = query(collection(db, "items"), where("status", "==", "available"));
        const snapshot = await getDocs(q);
        

        allItems = snapshot.docs.map(doc => ({ 
            id: doc.id, 
            ...doc.data() 
        }));

        render(allItems);

    } catch (error) {
        console.error("Marketplace Load Error:", error);
        grid.innerHTML = `<p style="color:var(--muted); text-align:center; grid-column: 1/-1;">
            Failed to load items. Please check your connection.
        </p>`;
    }
}

/**
 * Renders the item cards into the grid
 * @param {Array} items - Array of item objects
 */
function render(items) {
    if (!grid) return;
    
   
    grid.innerHTML = "";
    

    if (items.length === 0) {
        noResults.style.display = 'block';
        return;
    }
    noResults.style.display = 'none';

    
items.forEach(item => {
    const card = document.createElement('div');
    card.className = 'item-card';
    
    card.innerHTML = `
        <div class="img-container">
            <img src="${item.image}" onerror="this.src='https://via.placeholder.com/300x220?text=No+Image'">
        </div>
        <div style="padding: 1.5rem; display: flex; flex-direction: column; flex-grow: 1;">
            <span style="color: var(--secondary); font-weight: 800; font-size: 0.7rem; text-transform: uppercase;">${item.category}</span>
            <h3 style="color: var(--primary); margin: 5px 0; font-size: 1.2rem;">${item.title}</h3>
            <p style="font-weight: 800; font-size: 1.4rem; color: #1a1a1a; margin-bottom: 15px;">₹${item.price}</p>
            
            <div style="margin-top: auto; padding-top: 15px; border-top: 1px solid #eee; display: flex; align-items: center; gap: 10px;">
                <div style="width: 28px; height: 28px; background: #eee; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.7rem;">👤</div>
                <span style="font-size: 0.8rem; color: var(--muted);">${item.sellerName || 'DYP Student'}</span>
            </div>
        </div>
    `;

    card.onclick = () => window.location.href = `item.html?id=${item.id}`;
    grid.appendChild(card);
});
}


searchBar?.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = allItems.filter(item => 
        (item.title?.toLowerCase().includes(term)) || 
        (item.description?.toLowerCase().includes(term)) ||
        (item.category?.toLowerCase().includes(term))
    );
    render(filtered);
});


categoryButtons.forEach(btn => {
    btn.addEventListener('click', () => {
 
        categoryButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const selectedCat = btn.getAttribute('data-category');
        
        if (selectedCat === 'All') {
            render(allItems);
        } else {
            const filtered = allItems.filter(item => item.category === selectedCat);
            render(filtered);
        }
    });
});


loadMarketplace();