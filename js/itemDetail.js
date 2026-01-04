import { db } from "../firebase.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const params = new URLSearchParams(window.location.search);
const itemId = params.get('id');

async function loadDetails() {
    if (!itemId) {
        console.error("No Item ID found in URL.");
        return;
    }

    try {
        const docRef = doc(db, "items", itemId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            
            
            document.getElementById('title-display').innerText = data.title || "No Title";
            document.getElementById('breadcrumb-category').innerText = data.category || "General";
            document.getElementById('price-display').innerText = `₹${data.price}`;
            document.getElementById('category-badge').innerText = data.category || "Item";
            document.getElementById('description-display').innerText = data.description || "No description provided.";
            document.getElementById('condition-display').innerText = data.condition || "Used";
            document.getElementById('seller-name').innerText = data.sellerName || "DYP Student";
            
        
            const imgElement = document.getElementById('item-image');
            if (data.image) {
                imgElement.src = data.image;
            } else {
                imgElement.src = 'https://via.placeholder.com/400x400?text=No+Image+Available';
            }

            setupWhatsApp(data.title, data.price, data.sellerPhone); 

        } else {
            
            document.querySelector('.product-layout').innerHTML = `
                <div style="text-align:center; padding: 50px; grid-column: 1 / -1;">
                    <h2>Item Not Found</h2>
                    <p>The item you are looking for may have been sold or removed.</p>
                    <a href="index.html" class="btn btn-primary" style="text-decoration:none; margin-top:20px; display:inline-block;">Back to Marketplace</a>
                </div>`;
        }
    } catch (error) {
        console.error("Error fetching item details:", error);
    }
}

/**
 * Configures the "Chat with Seller" button
 * @param {string} title - The name of the item
 * @param {string} price - The price of the item
 * @param {string} phone - The seller's phone number (from Firestore)
 */
function setupWhatsApp(title, price, phone) {
    const contactBtn = document.getElementById('contactBtn');
    
    contactBtn.addEventListener('click', () => {
       
        const sellerNumber = phone || "911234567890"; 
        
        const message = encodeURIComponent(
            `Hi! I'm interested in buying your item: "${title}" priced at ₹${price} listed on DYP Swap. Is it still available?`
        );
        
        const whatsappUrl = `https://wa.me/${sellerNumber}?text=${message}`;
        
        window.open(whatsappUrl, '_blank');
    });
}

loadDetails();