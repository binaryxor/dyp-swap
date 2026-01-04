import { db } from '../firebase.js';
import { collection, query, where, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

async function calculateRealImpact() {
    try {
        const q = query(collection(db, "items"), where("status", "==", "sold"));
        const snapshot = await getDocs(q);
        const soldCount = snapshot.size;

        const co2PerItem = 0.8;
        const wastePerItem = 1.5;

        const totalCO2 = (soldCount * co2PerItem).toFixed(1);
        const totalWaste = (soldCount * wastePerItem).toFixed(1);


        animateValue("total-reused", 0, soldCount, 1500);
        animateValue("co2-saved", 0, totalCO2, 1500, " kg");
        animateValue("waste-prevented", 0, totalWaste, 1500, " kg");

        const goal = 500;
        const progressPercent = Math.min((soldCount / goal) * 100, 100);
        setTimeout(() => {
            document.getElementById('goal-progress').style.width = progressPercent + "%";
        }, 500);

    } catch (error) {
        console.error("Impact calculation error:", error);
    }
}

function animateValue(id, start, end, duration, suffix = "") {
    const obj = document.getElementById(id);
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const currentVal = progress * (end - start) + start;
        obj.innerHTML = currentVal.toFixed(progress === 1 && id === "total-reused" ? 0 : 1) + suffix;
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

calculateRealImpact();