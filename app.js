// CONFIGURACIÓN - CAMBIA AQUÍ TU API KEY DE GOLDAPI
const API_CONFIG = {
    goldapi_key: 'goldapi-19d6zf19mkocoegw-io', // REEMPLAZA con tu clave real
};

// NO toques nada más abajo de esta línea
const STORAGE_KEY = 'goldPortfolio';

let currentPrices = {
    '24k': 0,
    '22k': 0,
    '18k': 0,
    lastUpdate: null,
    source: 'GoldAPI'
};

window.onload = function() {
    loadData();
    updateDashboard();
    document.getElementById('purchaseDate').valueAsDate = new Date();
};

function showAlert(message, type = 'success') {
    const alertsDiv = document.getElementById('alerts');
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    alertsDiv.appendChild(alert);
    
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

function updatePurityField() {
    const karat = document.getElementById('karat').value;
    const customGroup = document.getElementById('customPurityGroup');
    const purityInput = document.getElementById('purity');
    
    if (karat === 'custom') {
        customGroup.style.display = 'block';
        purityInput.required = true;
    } else {
        customGroup.style.display = 'none';
        purityInput.required = false;
    }
}

function getPurity(karat) {
    const purityMap = {
        '24': 0.9999,
        '22': 0.9167,
        '18': 0.7500,
        '14': 0.5833
    };
    return purityMap[karat] || (parseFloat(karat) / 24);
}

function openModal() {
    document.getElementById('addModal').classList.add('active');
}

function closeModal() {
    document.getElementById('addModal').classList.remove('active');
    document.getElementById('purchaseForm').reset();
}

function addPurchase(event) {
    event.preventDefault();
    
    const karat = document.getElementById('karat').value;
    let purity;
    
    if (karat === 'custom') {
        purity = parseFloat(document.getElementById('purity').value);
    } else {
        purity = getPurity(karat);
    }
    
    const purchase = {
        id: Date.now(),
        date: document.getElementById('purchaseDate').value,
        description: document.getElementById('description').value,
        karat: karat === 'custom' ? 'custom' : parseFloat(karat),
        purity: purity,
        weight: parseFloat(document.getElementById('weight').value),
        price: parseFloat(document.getElementById('price').value),
        type: document.getElementById('type').value,
        notes: document.getElementById('notes').value
    };
    
    purchase.fineGold = purchase.weight * purchase.purity;
    
    const data = loadData();
    data.purchases.push(purchase);
    saveData(data);
    
    updateDashboard();
    closeModal();
    
    showAlert('✅ Compra añadida correctamente', 'success');
}

function deletePurchase(id) {
    if (!confirm('¿Estás seguro de eliminar esta compra?')) return;
    
    const data = loadData();
    data.purchases = data.purchases.filter(p => p.id !== id);
    saveData(data);
    updateDashboard();
    
    showAlert('🗑️ Compra eliminada', 'success');
}

async function updatePrices() {
    const btn = document.getElementById('updateBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="loading"></span> Actualizando...';
    
    try {
        if (!API_CONFIG.goldapi_key || API_CONFIG.goldapi_key === 'TU_API_KEY_AQUI') {
            throw new Error('Por favor configura tu API Key en el archivo app.js (línea 2)');
        }
        
        const prices = await fetchGoldAPI();
        
        if (prices) {
            currentPrices = prices;
            
            const data = loadData();
            data.prices = currentPrices;
            saveData(data);
            
            document.getElementById('price24k').textContent = currentPrices['24k'].toFixed(2);
            document.getElementById('price22k').textContent = currentPrices['22k'].toFixed(2);
            document.getElementById('price18k').textContent = currentPrices['18k'].toFixed(2);
            document.getElementById('lastUpdate').textContent = formatDateTime(currentPrices.lastUpdate);
            document.getElementById('priceSource').textContent = currentPrices.source;
            
            updateDashboard();
            showAlert('✅ Precios actualizados correctamente', 'success');
        }
    } catch (error) {
        console.error('Error fetching prices:', error);
        showAlert('❌ ' + error.message, 'error');
        
        const data = loadData();
        if (data.prices && data.prices['24k'] > 0) {
            currentPrices = data.prices;
            document.getElementById('price24k').textContent = currentPrices['24k'].toFixed(2);
            document.getElementById('price22k').textContent = currentPrices['22k'].toFixed(2);
            document.getElementById('price18k').textContent = currentPrices['18k'].toFixed(2);
            document.getElementById('lastUpdate').textContent = formatDateTime(currentPrices.lastUpdate) + ' (caché)';
        }
    } finally {
        btn.disabled = false;
        btn.innerHTML = '🔄 Actualizar Precios';
    }
}

async function fetchGoldAPI() {
    const response = await fetch(`https://www.goldapi.io/api/XAU/EUR`, {
        headers: {
            'x-access-token': API_CONFIG.goldapi_key
        }
    });
    
    if (!response.ok) {
        if (response.status === 401) {
            throw new Error('API Key inválida. Verifica tu clave en GoldAPI.io');
        }
        throw new Error('Error en GoldAPI: ' + response.status);
    }
    
    const data = await response.json();
    const price24k = parseFloat(data.price_gram_24k);
    
    return {
        '24k': price24k * 0.9999,
        '22k': price24k * 0.9167,
        '18k': price24k * 0.7500,
        lastUpdate: new Date().toISOString(),
        source: 'GoldAPI'
    };
}

function updateDashboard() {
    const data = loadData();
    const purchases = data.purchases;
    
    if (purchases.length === 0) {
        showEmptyState();
        resetSummaryCards();
        return;
    }
    
    let totalCost = 0;
    let totalValue = 0;
    let weight24k = 0;
    let weight18k = 0;
    let value24k = 0;
    let value18k = 0;
    
    purchases.forEach(p => {
        totalCost += p.price;
        
        let pricePerGram;
        if (p.karat >= 23.5) {
            pricePerGram = currentPrices['24k'];
            weight24k += p.fineGold;
            value24k += p.fineGold * pricePerGram;
        } else if (p.karat >= 21) {
            pricePerGram = currentPrices['22k'];
        } else if (p.karat >= 17) {
            pricePerGram = currentPrices['18k'];
            weight18k += p.fineGold;
            value18k += p.fineGold * pricePerGram;
        } else {
            pricePerGram = currentPrices['24k'] * (p.karat / 24);
        }
        
        totalValue += p.fineGold * pricePerGram;
    });
    
    const totalProfit = totalValue - totalCost;
    const totalReturn = totalCost > 0 ? ((totalValue / totalCost - 1) * 100) : 0;
    
    document.getElementById('totalValue').textContent = formatEur(totalValue);
    document.getElementById('totalCost').textContent = formatEur(totalCost);
    document.getElementById('totalProfit').textContent = formatEur(totalProfit);
    document.getElementById('totalReturn').textContent = totalReturn.toFixed(2) + '%';
    
    document.getElementById('value24k').textContent = formatEur(value24k);
    document.getElementById('weight24k').textContent = weight24k.toFixed(2);
    document.getElementById('value18k').textContent = formatEur(value18k);
    document.getElementById('weight18k').textContent = weight18k.toFixed(2);
    
    const profitCard = document.getElementById('profitCard');
    profitCard.className = totalProfit >= 0 ? 'card green' : 'card red';
    
    renderTable(purchases);
}

function resetSummaryCards() {
    document.getElementById('totalValue').textContent = '€0.00';
    document.getElementById('totalCost').textContent = '€0.00';
    document.getElementById('totalProfit').textContent = '€0.00';
    document.getElementById('totalReturn').textContent = '0.00%';
    document.getElementById('value24k').textContent = '€0.00';
    document.getElementById('weight24k').textContent = '0.00';
    document.getElementById('value18k').textContent = '€0.00';
    document.getElementById('weight18k').textContent = '0.00';
}

function renderTable(purchases) {
    if (purchases.length === 0) {
        showEmptyState();
        return;
    }
    
    let html = '<div style="overflow-x: auto;"><table><thead><tr>';
    html += '<th>Fecha</th>';
    html += '<th>Descripción</th>';
    html += '<th>Quilataje</th>';
    html += '<th>Peso</th>';
    html += '<th>Coste</th>';
    html += '<th>Valor Actual</th>';
    html += '<th>Beneficio</th>';
    html += '<th>%</th>';
    html += '<th>Acciones</th>';
    html += '</tr></thead><tbody>';
    
    purchases.forEach(p => {
        let pricePerGram;
        if (p.karat >= 23.5) {
            pricePerGram = currentPrices['24k'];
        } else if (p.karat >= 21) {
            pricePerGram = currentPrices['22k'];
        } else if (p.karat >= 17) {
            pricePerGram = currentPrices['18k'];
        } else {
            pricePerGram = currentPrices['24k'] * (p.karat / 24);
        }
        
        const currentValue = p.fineGold * pricePerGram;
        const profit = currentValue - p.price;
        const returnPct = p.price > 0 ? ((currentValue / p.price - 1) * 100) : 0;
        
        const profitClass = profit >= 0 ? 'positive' : 'negative';
        
        html += '<tr>';
        html += `<td>${formatDate(p.date)}</td>`;
        html += `<td><strong>${p.description}</strong>${p.notes ? '<br><small style="color: #a0aec0;">' + p.notes + '</small>' : ''}</td>`;
        html += `<td>${p.karat === 'custom' ? 'Custom' : p.karat + 'K'}</td>`;
        html += `<td>${p.weight.toFixed(2)}g<br><small style="color: #a0aec0;">(${p.fineGold.toFixed(2)}g fino)</small></td>`;
        html += `<td>${formatEur(p.price)}</td>`;
        html += `<td><strong>${formatEur(currentValue)}</strong></td>`;
        html += `<td class="${profitClass}">${formatEur(profit)}</td>`;
        html += `<td class="${profitClass}">${returnPct.toFixed(2)}%</td>`;
        html += `<td><button class="delete-btn" onclick="deletePurchase(${p.id})">🗑️</button></td>`;
        html += '</tr>';
    });
    
    html += '</tbody></table></div>';
    document.getElementById('purchasesTable').innerHTML = html;
}

function showEmptyState() {
    const html = `
        <div class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"></path>
                <path d="M12 18V6"></path>
            </svg>
            <h3 style="color: #4a5568; margin-bottom: 10px;">No tienes compras registradas</h3>
            <p>Añade tu primera compra de oro para empezar a seguir tu inversión</p>
        </div>
    `;
    document.getElementById('purchasesTable').innerHTML = html;
}

function loadData() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        const data = JSON.parse(stored);
        if (data.prices && data.prices['24k'] > 0) {
            currentPrices = data.prices;
            document.getElementById('price24k').textContent = currentPrices['24k'].toFixed(2);
            document.getElementById('price22k').textContent = currentPrices['22k'].toFixed(2);
            document.getElementById('price18k').textContent = currentPrices['18k'].toFixed(2);
            if (currentPrices.lastUpdate) {
                document.getElementById('lastUpdate').textContent = formatDateTime(currentPrices.lastUpdate);
            }
        }
        return data;
    }
    return { purchases: [], prices: currentPrices };
}

function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function formatEur(amount) {
    return '€' + amount.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatDateTime(isoStr) {
    const date = new Date(isoStr);
    return date.toLocaleString('es-ES', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

}
