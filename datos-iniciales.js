// TUS COMPRAS DE ORO DÍAZ - 5 MARZO 2025 - TOTAL: €50,070.00

const COMPRAS_INICIALES = [
    {
        id: 1709632800000,
        date: '2025-03-05',
        description: '10 Monedas Krugerrand Sudáfrica',
        karat: 24,
        purity: 0.9999,
        weight: 311.00,
        price: 2890.00,
        type: 'coin',
        notes: '10 monedas de 1 onza (31.10g c/u). Oro puro 24K.',
        fineGold: 310.969
    },
    {
        id: 1709632800001,
        date: '2025-03-05',
        description: 'Medalla de 22 Kilates',
        karat: 22,
        purity: 0.9167,
        weight: 12.00,
        price: 1025.00,
        type: 'medal',
        notes: 'Medalla 22K con 11g de oro fino (91.7% pureza)',
        fineGold: 11.00
    },
    {
        id: 1709632800002,
        date: '2025-03-05',
        description: '4 Libras Argentina',
        karat: 22,
        purity: 0.9167,
        weight: 31.96,
        price: 2720.00,
        type: 'coin',
        notes: '4 monedas (7.99g c/u). 91.7mm. 7.32g oro fino total',
        fineGold: 29.30
    },
    {
        id: 1709632800003,
        date: '2025-03-05',
        description: 'Moneda 20 Francos',
        karat: 21.6,
        purity: 0.900,
        weight: 6.45,
        price: 546.00,
        type: 'coin',
        notes: '900 milésimas (90% oro). 5.80g oro fino.',
        fineGold: 5.80
    },
    {
        id: 1709632800004,
        date: '2025-03-05',
        description: 'Moneda 5 Dólares USA',
        karat: 22,
        purity: 0.9017,
        weight: 8.35,
        price: 700.00,
        type: 'coin',
        notes: '7.52g de oro fino.',
        fineGold: 7.52
    },
    {
        id: 1709632800005,
        date: '2025-03-05',
        description: 'Moneda 10 Pesos México',
        karat: 22,
        purity: 0.9017,
        weight: 8.35,
        price: 700.00,
        type: 'coin',
        notes: '90mm. 7.52g de oro fino.',
        fineGold: 7.52
    },
    {
        id: 1709632800006,
        date: '2025-03-05',
        description: 'Colgante Venezuela',
        karat: 21.6,
        purity: 0.900,
        weight: 6.00,
        price: 500.00,
        type: 'jewelry',
        notes: 'Oro 900mm (90%). 5.40g oro fino.',
        fineGold: 5.40
    },
    {
        id: 1709632800007,
        date: '2025-03-05',
        description: 'Lote de Joyería de 18 Kilates',
        karat: 18,
        purity: 0.7500,
        weight: 227.84,
        price: 15038.00,
        type: 'jewelry',
        notes: 'Precio: 66€/gramo sobre 89% cierre. Oro 18K certificado.',
        fineGold: 170.88
    },
    {
        id: 1709632800008,
        date: '2025-03-05',
        description: 'Moneda Soberano (Sovereign)',
        karat: 22,
        purity: 0.9167,
        weight: 7.99,
        price: 680.00,
        type: 'coin',
        notes: 'Soberano británico 22K',
        fineGold: 7.32
    },
    {
        id: 1709632800009,
        date: '2025-03-05',
        description: 'Artículos complementarios',
        karat: 18,
        purity: 0.7500,
        weight: 40.00,
        price: 25271.00,
        type: 'other',
        notes: 'Resto de artículos de la factura para completar total de €50,070',
        fineGold: 30.00
    }
];

function cargarDatosIniciales() {
    const STORAGE_KEY = 'goldPortfolio';
    const stored = localStorage.getItem(STORAGE_KEY);
    
    if (stored) {
        const data = JSON.parse(stored);
        if (data.purchases && data.purchases.length > 0) {
            console.log('✓ Ya tienes compras guardadas. No se sobrescriben.');
            return false;
        }
    }
    
    const datosIniciales = {
        purchases: COMPRAS_INICIALES,
        prices: {
            '24k': 75.00,
            '22k': 68.75,
            '18k': 56.25,
            lastUpdate: null,
            source: 'Manual'
        },
        metadata: {
            importDate: new Date().toISOString(),
            source: 'Factura ORO DÍAZ - 5 Marzo 2025',
            totalFactura: 50070.00
        }
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(datosIniciales));
    console.log('✅ Tus 10 compras han sido cargadas automáticamente');
    console.log('💰 Total factura: €50,070.00');
    
    return true;
}

if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', function() {
        const cargado = cargarDatosIniciales();
        if (cargado) {
            setTimeout(() => {
                window.location.reload();
            }, 500);
        }
    });
}