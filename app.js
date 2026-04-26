// State
let selectedFlowers = [];
let selectedCake = null;

// Constants
const TOTAL_FLOWERS = 9;
const TOTAL_CAKES = 9;
const MAX_FLOWERS = 8;

// Positions mapping for a 3x3 sprite sheet (Cakes only now)
const getBackgroundPosition = (index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    return `${col * 50}% ${row * 50}%`;
};

const FLOWER_DATA = [
    { name: "Cherry Blossom", color: "Sakura Pink", desc: "Delicate and fleeting", file: "flower_1_cherry_blossom.png" },
    { name: "Daisy", color: "Pure White", desc: "Innocent and fresh", file: "flower_2_daisy.png" },
    { name: "Lily", color: "Warm Peach", desc: "Elegant and sophisticated", file: "flower_3_lily.png" },
    { name: "Anemone", color: "Deep Purple", desc: "Unique and artistic", file: "flower_4_anemone.png" },
    { name: "Lavender", color: "Calm Violet", desc: "Scented and soothing", file: "flower_5_lavender.png" },
    { name: "Tulip", color: "Vivid Orange", desc: "Bold and spirited", file: "flower_6_tulip.png" },
    { name: "Hibiscus", color: "Tropical Red", desc: "Exotic and vibrant", file: "flower_7_hibiscus.png" },
    { name: "Poppy", color: "Crimson Blaze", desc: "Playful and bright", file: "flower_8_poppy.png" },
    { name: "Camellia", color: "Soft Blush", desc: "Formal and graceful", file: "flower_9_camellia.png" }
];

const CAKE_DATA = [
    { name: "Rich Chocolate", desc: "Dark and decadent", file: "flavor_cake_1_chocolate.png" },
    { name: "Creamy Vanilla", desc: "Sweet and classic", file: "flavor_cake_2_vanilla.png" },
    { name: "Strawberry Bloom", desc: "Light and fruity", file: "flavor_cake_3_strawberry.png" },
    { name: "Zesty Lemon", desc: "Bright and refreshing", file: "flavor_cake_4_lemon.png" },
    { name: "Red Velvet", desc: "Bold and smooth", file: "flavor_cake_5_red_velvet.png" },
    { name: "Carrot Harvest", desc: "Spiced and nutty", file: "flavor_cake_6_carrot.png" },
    { name: "Matcha Mist", desc: "Earthy and refined", file: "flavor_cake_7_matcha.png" },
    { name: "Cookies & Cream", desc: "Crunchy and sweet", file: "flavor_cake_8_cookies_cream.png" },
    { name: "Choco Raspberry", desc: "Dark and tangy", file: "flavor_cake_9_chocolate_raspberry.png" }
];

// Initialize grids
document.addEventListener('DOMContentLoaded', () => {
    const flowerGrid = document.getElementById('flower-grid');
    const cakeGrid = document.getElementById('cake-grid');

    // Check for shared data
    const urlParams = new URLSearchParams(window.location.search);
    const sharedCard = urlParams.get('card');
    
    if (sharedCard) {
        try {
            const data = JSON.parse(atob(sharedCard));
            selectedFlowers = data.f || [];
            selectedCake = data.c || 0;
            
            // Populate note fields so they can be used in setupCakePhase
            document.getElementById('note-to').value = data.t || '';
            document.getElementById('note-message').value = data.m || '';
            document.getElementById('note-from').value = data.fr || '';
            
            // Set up note display
            document.getElementById('display-to').textContent = data.t || '';
            document.getElementById('display-message').textContent = data.m || '';
            document.getElementById('display-from').textContent = data.fr || '';
            
            // Go straight to cake cutting
            setupCakePhase();
            nextStep(4, false);
            return; // Don't populate setup grids if we're in shared view
        } catch (e) {
            console.error("Invalid share link", e);
        }
    }

    // Populate Flowers
    for (let i = 0; i < TOTAL_FLOWERS; i++) {
        const data = FLOWER_DATA[i] || { name: "Flower", color: "Pastel", desc: "Beautiful" };
        const card = document.createElement('div');
        card.className = 'item-card';
        
        const spriteContainer = document.createElement('div');
        spriteContainer.className = 'sprite-container';
        
        const sprite = document.createElement('div');
        sprite.className = 'flower-sprite';
        sprite.style.backgroundImage = `url("assets/${data.file}")`;
        
        spriteContainer.appendChild(sprite);
        card.appendChild(spriteContainer);

        // Text Content
        const info = document.createElement('div');
        info.className = 'flower-info';
        info.innerHTML = `
            <div class="flower-name">${data.name}</div>
            <div class="flower-color">${data.color}</div>
            <div class="flower-desc">${data.desc}</div>
        `;
        card.appendChild(info);

        // Controls
        const controls = document.createElement('div');
        controls.className = 'qty-controls';
        
        const minus = document.createElement('button');
        minus.innerHTML = '&minus;';
        minus.onclick = (e) => { e.stopPropagation(); removeFlower(i); };
        
        const qty = document.createElement('span');
        qty.id = `qty-display-${i}`;
        qty.innerText = '0';
        
        const plus = document.createElement('button');
        plus.innerHTML = '&plus;';
        plus.onclick = (e) => { e.stopPropagation(); toggleFlower(i, card); };
        
        controls.appendChild(minus);
        controls.appendChild(qty);
        controls.appendChild(plus);
        card.appendChild(controls);
        
        const wrapper = document.createElement('div');
        wrapper.className = 'item-card-wrapper';
        wrapper.appendChild(card);
        flowerGrid.appendChild(wrapper);
    }

    // Populate Cakes
    for (let i = 0; i < TOTAL_CAKES; i++) {
        const data = CAKE_DATA[i];
        const card = document.createElement('div');
        card.className = 'item-card';
        card.onclick = () => selectCake(i, card);
        
        const spriteContainer = document.createElement('div');
        spriteContainer.className = 'sprite-container';
        
        const sprite = document.createElement('div');
        sprite.className = 'cake-sprite';
        sprite.style.backgroundImage = `url("assets/${data.file}")`;
        
        spriteContainer.appendChild(sprite);
        card.appendChild(spriteContainer);

        // Text Content
        const info = document.createElement('div');
        info.className = 'flower-info';
        info.innerHTML = `
            <div class="flower-name">${data.name}</div>
            <div class="flower-desc">${data.desc}</div>
        `;
        card.appendChild(info);
        
        const wrapper = document.createElement('div');
        wrapper.className = 'item-card-wrapper';
        wrapper.appendChild(card);
        cakeGrid.appendChild(wrapper);
    }
});

// Selection Logic
function toggleFlower(index, element) {
    if (selectedFlowers.length < MAX_FLOWERS) {
        selectedFlowers.push(index);
        element.classList.add('selected');
        
        // Update display
        const count = selectedFlowers.filter(f => f === index).length;
        const qtyDisplay = document.getElementById(`qty-display-${index}`);
        if (qtyDisplay) qtyDisplay.innerText = `${count}`;
    } else {
        alert(`You can only select up to ${MAX_FLOWERS} flowers for the bouquet.`);
    }
    
    updateFlowerCounter();
}

function removeFlower(index) {
    const idx = selectedFlowers.lastIndexOf(index);
    if (idx > -1) {
        selectedFlowers.splice(idx, 1);
        
        const count = selectedFlowers.filter(f => f === index).length;
        const qtyDisplay = document.getElementById(`qty-display-${index}`);
        if (qtyDisplay) {
            qtyDisplay.innerText = `${count}`;
            if (count === 0) {
                // Find the card that contains this display
                const card = qtyDisplay.closest('.item-card');
                if (card) card.classList.remove('selected');
            }
        }
    }
    updateFlowerCounter();
}

function clearFlowers() {
    selectedFlowers = [];
    document.querySelectorAll('#flower-grid .item-card').forEach((card, i) => {
        card.classList.remove('selected');
        const qtyDisplay = document.getElementById(`qty-display-${i}`);
        if (qtyDisplay) qtyDisplay.innerText = '0';
    });
    updateFlowerCounter();
}

function updateFlowerCounter() {
    document.getElementById('bouquet-counter').innerText = `${selectedFlowers.length}/${MAX_FLOWERS} Selected`;
    document.getElementById('btn-next-flowers').disabled = selectedFlowers.length === 0;
}

function selectCake(index, element) {
    selectedCake = index;
    
    // Clear previous selection
    const cards = document.getElementById('cake-grid').getElementsByClassName('item-card');
    for (let card of cards) {
        card.classList.remove('selected');
    }
    
    element.classList.add('selected');
    document.getElementById('btn-next-cakes').disabled = false;
}

// Navigation
function nextStep(step, updateHistory = true) {
    window.scrollTo(0, 0);
    // Hide all views
    document.querySelectorAll('.view').forEach(v => {
        v.classList.add('hidden');
        v.classList.remove('active');
    });
    
    // Show target view
    const views = ['step-landing', 'step-flowers', 'step-cakes', 'step-note', 'step-result-cake', 'step-result-final'];
    const target = document.getElementById(views[step]);
    if (!target) return;

    target.classList.remove('hidden');
    
    if (updateHistory) {
        history.pushState({ step: step }, '', `#step${step}`);
    }

    // Scroll to top
    window.scrollTo(0, 0);

    // small delay for transition
    setTimeout(() => {
        target.classList.add('active');
    }, 50);
}

// Handle Browser Back Button
window.onpopstate = function(event) {
    if (event.state && event.state.step !== undefined) {
        nextStep(event.state.step, false);
    } else {
        nextStep(0, false);
    }
};

// Initial state for history
history.replaceState({ step: 0 }, '', '#step0');

// Finish Setup -> Result View
function finishSetup() {
    const toInput = document.getElementById('note-to');
    const messageInput = document.getElementById('note-message');
    const fromInput = document.getElementById('note-from');

    const to = toInput.value || toInput.placeholder || 'Dear Beloved,';
    const message = messageInput.value || messageInput.placeholder || 'Happy Birthday!';
    const from = fromInput.value || fromInput.placeholder || 'Sincerely, Me';

    document.getElementById('display-to').textContent = to;
    document.getElementById('display-message').textContent = message;
    document.getElementById('display-from').textContent = from;

    setupCakePhase();
    nextStep(4);
}

function setupCakePhase() {
    const cakeDisplay = document.getElementById('result-cake');
    const cakeData = CAKE_DATA[selectedCake];
    cakeDisplay.style.backgroundImage = `url("assets/${cakeData.file}")`;
    cakeDisplay.style.backgroundPosition = 'center';
    
    // Reset cake animation class
    cakeDisplay.classList.remove('cake-cut-anim');
}

function cutCake() {
    const cake = document.getElementById('result-cake');
    cake.classList.add('cake-cut-anim');
    
    // After animation, transition to bouquet
    setTimeout(transitionToBouquet, 1000);
}

function shareLink() {
    const toInput = document.getElementById('note-to');
    const messageInput = document.getElementById('note-message');
    const fromInput = document.getElementById('note-from');

    const data = {
        f: selectedFlowers,
        c: selectedCake,
        t: toInput.value || toInput.placeholder,
        m: messageInput.value || messageInput.placeholder,
        fr: fromInput.value || fromInput.placeholder
    };
    
    const encodedData = btoa(JSON.stringify(data));
    const shareUrl = `${window.location.origin}${window.location.pathname}?card=${encodedData}`;
    
    navigator.clipboard.writeText(shareUrl).then(() => {
        alert("Link copied to clipboard! Send it to your love.");
    }).catch(err => {
        console.error('Failed to copy: ', err);
        alert("Could not copy automatically. Please copy the URL from your browser address bar.");
    });
}

// Result Phase 2: Bouquet Reveal
function transitionToBouquet() {
    nextStep(5);
    setupBouquet();
}

function setupBouquet() {
    const container = document.getElementById('bouquet-container');
    container.innerHTML = '';
    
    // Base setup for bouquet arrangement
    const angles = [-30, 0, 30, -15, 15, -45, 45, 0];
    const scales = [0.9, 1.1, 0.9, 1, 1, 0.85, 0.85, 1.2];
    const xOffsets = [-80, 0, 80, -40, 40, -110, 110, 0];
    const yOffsets = [20, -20, 20, 0, 0, 40, 40, -40];
    
    selectedFlowers.forEach((flowerIndex, i) => {
        const data = FLOWER_DATA[flowerIndex];
        const flower = document.createElement('div');
        flower.className = 'bouquet-flower';
        flower.style.backgroundImage = `url('assets/${data.file}')`;
        
        // Arrange them nicely based on max 8 items
        const transform = `translate(calc(-50% + ${xOffsets[i]}px), calc(-50% + ${yOffsets[i]}px)) rotate(${angles[i]}deg) scale(${scales[i]})`;
        
        flower.style.left = '50%';
        flower.style.top = '50%';
        flower.style.zIndex = i; // stack them based on selection order
        
        container.appendChild(flower);
        
        // Animate in sequence
        setTimeout(() => {
            flower.classList.add('revealed');
            flower.style.transform = transform;
        }, i * 300 + 100);
    });
}
