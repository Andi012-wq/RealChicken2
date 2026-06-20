const menuData = {
    "Kafe & Pije të Ngrohta": [
        { name: "Espresso", price: 1.20, prepTime: 2, probability: 0.90 },
        { name: "Macchiato e Vogël", price: 1.50, prepTime: 2, probability: 0.90 },
        { name: "Macchiato e Madhe", price: 1.80, prepTime: 3, probability: 0.90 },
        { name: "Cappuccino", price: 2.00, prepTime: 3, probability: 0.90 },
        { name: "Caffè Latte", price: 2.20, prepTime: 3, probability: 0.90 }
    ],
    "Pije të Ftohta & Lëngje": [
        { name: "Ujë Natyral 0.33l", price: 1.00, prepTime: 1, probability: 0.40 },
        { name: "Coca Cola / Zero", price: 1.80, prepTime: 1, probability: 0.40 },
        { name: "Limonadë Shtëpie", price: 2.50, prepTime: 3, probability: 0.40 },
        { name: "Red Chicken Smoothie", price: 3.50, prepTime: 5, probability: 0.40 }
    ],
    "Fast Food (Pula & Patate)": [
        { name: "Classic Chicken Burger", price: 3.50, prepTime: 5, probability: 0.10 },
        { name: "Zinger Spicy Burger", price: 4.50, prepTime: 7, probability: 0.10 },
        { name: "Chicken Nuggets (6 copë)", price: 3.00, prepTime: 6, probability: 0.10 },
        { name: "Patate të Skuqura Klasike", price: 1.50, prepTime: 4, probability: 0.10 }
    ],
    "Ushqime Luksoze": [
        { name: "Filetë Pule në Zgara", price: 6.50, prepTime: 12, probability: 0.05 },
        { name: "Pulë në Sos Kërpudhash", price: 7.50, prepTime: 15, probability: 0.05 },
        { name: "Sallatë Cezar me Pulë", price: 4.80, prepTime: 5, probability: 0.05 },
        { name: "Pasta Alfredo me Pulë", price: 6.00, prepTime: 10, probability: 0.05 }
    ],
    "Desertë & Ëmbëlsira": [
        { name: "Trileçe", price: 2.20, prepTime: 2, probability: 0.20 },
        { name: "Sufle Çokollate", price: 3.50, prepTime: 8, probability: 0.20 },
        { name: "Cheesecake Dredhëze", price: 2.50, prepTime: 2, probability: 0.20 },
        { name: "Pancakes me Nutella", price: 3.00, prepTime: 5, probability: 0.20 }
    ]
};

const zonesConfig = { 1: 10, 2: 5, 3: 5, 4: 3 };
const tablesData = {}; 
let currentTable = null;
let currentCart = [];

function initSystem() {
    renderMenu();
    initTables();
    renderEarningsUI();
}

function renderMenu() {
    const container = document.getElementById('menu-container');
    container.innerHTML = '';
    for (let category in menuData) {
        const catDiv = document.createElement('div');
        catDiv.className = 'menu-category';
        const title = document.createElement('h4');
        title.innerText = category;
        catDiv.appendChild(title);
        const itemsGrid = document.createElement('div');
        itemsGrid.className = 'menu-items-grid';
        menuData[category].forEach(item => {
            const btn = document.createElement('button');
            btn.className = 'btn-item';
            btn.innerHTML = `<strong>${item.name}</strong><br>${item.price.toFixed(2)}€ | ⏳ ${item.prepTime} min`;
            btn.onclick = () => addToCart(item.name, item.price, item.prepTime);
            itemsGrid.appendChild(btn);
        });
        catDiv.appendChild(itemsGrid);
        container.appendChild(catDiv);
    }
}

function initTables() {
    for (let zoneId in zonesConfig) {
        const count = zonesConfig[zoneId];
        const container = document.getElementById(`zone-${zoneId}-tables`);
        for (let i = 1; i <= count; i++) {
            const tableId = `T${zoneId}-${i}`;
            tablesData[tableId] = {
                status: 'green',
                timer: null,
                remainingTime: 0,
                items: [],
                totalBill: 0,
                earnings: 0 
            };
            const btn = document.createElement('button');
            btn.id = `btn-${tableId}`;
            btn.className = 'table-btn status-green';
            btn.innerText = `T${zoneId}-${i}`;
            btn.onclick = () => handleTableClick(tableId);
            container.appendChild(btn);
        }
    }
}

function handleTableClick(tableId) {
    currentTable = tableId;
    const table = tablesData[tableId];
    if (table.status === 'green') {
        document.getElementById('selected-table-label').innerText = `Tavolina ${tableId}`;
        currentCart = [];
        updateCartUI();
        showView('view-order');
    } else {
        document.getElementById('action-table-label').innerText = `Tavolina ${tableId}`;
        showActionView(tableId);
    }
}

function addToCart(name, price, prepTime) {
    const existing = currentCart.find(item => item.name === name);
    if (existing) { existing.qty += 1; } 
    else { currentCart.push({ name, price, prepTime, qty: 1 }); }
    updateCartUI();
}

function updateCartUI() {
    const list = document.getElementById('cart-list');
    list.innerHTML = '';
    let total = 0;
    currentCart.forEach(item => {
        total += item.price * item.qty;
        const li = document.createElement('li');
        li.innerText = `${item.name} x${item.qty} - ${(item.price * item.qty).toFixed(2)}€`;
        list.appendChild(li);
    });
    document.getElementById('cart-total').innerText = total.toFixed(2);
}

function autoSuggestOrder() {
    currentCart = []; 
    let allItemsWithProb = [];
    for (let category in menuData) {
        menuData[category].forEach(item => { allItemsWithProb.push(item); });
    }
    const targetCount = Math.floor(Math.random() * (5 - 3 + 1)) + 3;
    let selectedCount = 0;
    while (selectedCount < targetCount) {
        const randomItem = allItemsWithProb[Math.floor(Math.random() * allItemsWithProb.length)];
        const rollChance = Math.random(); 
        if (rollChance <= randomItem.probability) {
            const existing = currentCart.find(item => item.name === randomItem.name);
            if (existing) { existing.qty += 1; } 
            else { currentCart.push({ name: randomItem.name, price: randomItem.price, prepTime: randomItem.prepTime, qty: 1 }); }
            selectedCount++;
        }
    }
    updateCartUI();
}

// 1. DËRGIMI NË KUZHINË (Bëhet E KUQE)
function submitOrder() {
    if (currentCart.length === 0) { alert("Shto produkte ose përdor autopilot!"); return; }
    const maxPrepTimeMinutes = Math.max(...currentCart.map(item => item.prepTime));
    const table = tablesData[currentTable];
    
    table.status = 'red'; 
    table.remainingTime = maxPrepTimeMinutes * 60; // sekonda
    table.items = [...currentCart]; 
    table.totalBill = currentCart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    updateTableColorUI(currentTable, 'red');
    startKitchenTimer(currentTable);
    showView('view-tables');
}

// Kohëmatësi i Kuzhinës (E Kuqe -> E Kaltër)
function startKitchenTimer(tableId) {
    const table = tablesData[tableId];
    if (table.timer) clearInterval(table.timer);

    table.timer = setInterval(() => {
        table.remainingTime--;
        if (currentTable === tableId && !document.getElementById('view-action').classList.contains('hidden')) {
            document.getElementById('action-timer').innerText = formatTime(table.remainingTime);
        }
        if (table.remainingTime <= 0) {
            clearInterval(table.timer);
            
            // Kur kryhet gatimi, bëhet E KALTËR (Gati në Shank)
            table.status = 'blue';
            updateTableColorUI(tableId, 'blue');
            
            if (currentTable === tableId) { showActionView(tableId); }
        }
    }, 1000);
}

// 2. AKSIONI: KUR KAMARIERI E DERGON TE TAVOLINA (E Kaltër -> E Pembe)
function serveToTable() {
    const table = tablesData[currentTable];
    table.status = 'purple'; // Tani dërgohet dhe bëhet Purple (E zënë)
    
    // 6 deri 7 minuta kohë random që klienti ha ushqimin
    const randomEatingSeconds = Math.floor(Math.random() * (420 - 360 + 1)) + 360; 
    table.remainingTime = randomEatingSeconds;
    
    updateTableColorUI(currentTable, 'purple');
    startEatingTimer(currentTable);
    showActionView(currentTable);
}

// Kohëmatësi i ngrënies (E Pembe)
function startEatingTimer(tableId) {
    const table = tablesData[tableId];
    if (table.timer) clearInterval(table.timer);

    table.timer = setInterval(() => {
        table.remainingTime--;
        if (currentTable === tableId && !document.getElementById('view-action').classList.contains('hidden')) {
            document.getElementById('action-timer').innerText = formatTime(table.remainingTime);
        }
        if (table.remainingTime <= 0) {
            clearInterval(table.timer);
            // Koha mbaroi, por rri purple derisa kamarieri të shtyp DONE dhe të marr paratë
        }
    }, 1000);
}

function showActionView(tableId) {
    const table = tablesData[tableId];
    const statusTxt = document.getElementById('action-table-status');
    const timerContainer = document.getElementById('timer-display-container');
    const btnServe = document.getElementById('btn-serve');
    const btnDone = document.getElementById('btn-done');
    const itemsList = document.getElementById('action-order-items');

    showView('view-action');
    itemsList.innerHTML = '';
    table.items.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${item.name}</strong> x${item.qty} - ${(item.price * item.qty).toFixed(2)}€`;
        itemsList.appendChild(li);
    });
    document.getElementById('action-order-total').innerText = table.totalBill.toFixed(2);

    // Fshehim fillimisht të dy butonat
    btnServe.classList.add('hidden');
    btnDone.classList.add('hidden');

    if (table.status === 'red') {
        statusTxt.innerText = "Në Kuzhinë (Duke u përgatitur...)";
        statusTxt.style.color = "var(--red)";
        timerContainer.classList.remove('hidden');
        document.getElementById('action-timer').innerText = formatTime(table.remainingTime);
    } 
    else if (table.status === 'blue') {
        statusTxt.innerText = "Gati në Shank! Merre dhe dërgoje te klienti.";
        statusTxt.style.color = "var(--blue)";
        timerContainer.classList.add('hidden'); // S'ka timer sa rri në shank
        btnServe.classList.remove('hidden'); // Shfaqet butoni për dërgim
    } 
    else if (table.status === 'purple') {
        statusTxt.innerText = "E zënë (Klientët janë duke ngrënë)";
        statusTxt.style.color = "var(--purple)";
        timerContainer.classList.remove('hidden');
        document.getElementById('action-timer').innerText = formatTime(table.remainingTime);
        btnDone.classList.remove('hidden'); // Shfaqet butoni DONE për të marrë lekët
    }
}

// 3. MBYLLJA (Done -> E Gjelbër + mbledh paratë)
function markAsDone() {
    const table = tablesData[currentTable];
    if (table.timer) clearInterval(table.timer);
    
    table.earnings += table.totalBill; // Shtohen lekët te fitimi i tavolinës
    table.status = 'green';
    table.items = [];
    table.remainingTime = 0;
    table.totalBill = 0;
    
    updateTableColorUI(currentTable, 'green');
    renderEarningsUI(); 
    showView('view-tables');
}

function renderEarningsUI() {
    const container = document.getElementById('earnings-table-list');
    container.innerHTML = '';
    let grandTotal = 0;
    for (let tableId in tablesData) {
        grandTotal += tablesData[tableId].earnings;
        const div = document.createElement('div');
        div.className = 'earning-card';
        div.innerHTML = `<strong>Tavolina ${tableId}</strong><br>${tablesData[tableId].earnings.toFixed(2)}€`;
        container.appendChild(div);
    }
    document.getElementById('grand-total-profit').innerText = grandTotal.toFixed(2);
}

function updateTableColorUI(tableId, color) {
    const btn = document.getElementById(`btn-${tableId}`);
    btn.className = `table-btn status-${color}`;
}

function formatTime(seconds) {
    if (seconds < 0) return "00:00";
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    document.getElementById(viewId).classList.remove('hidden');
}

window.onload = initSystem;