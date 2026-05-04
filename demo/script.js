/**
 * SISTEMA DE GESTIÓN DE MEMORIA - RAM NEXUS
 * Simulación de Partición Dinámica con Algoritmo First-Fit
 */

const TOTAL_RAM = 1024;
let memory = [{ id: null, size: TOTAL_RAM, type: 'hole' }]; // Estado inicial: 1 solo hueco de 1024KB

function updateUI() {
    const ramView = document.getElementById('ramView');
    ramView.innerHTML = '';
    
    let used = 0;
    let holes = [];

    memory.forEach((block, index) => {
        const div = document.createElement('div');
        div.className = 'memory-block ' + (block.type === 'process' ? 'block-process' : 'block-hole');
        div.style.width = (block.size / TOTAL_RAM * 100) + '%';

        if (block.type === 'process') {
            used += block.size;
            div.innerHTML = '<span>' + block.id + '</span><span style=\"font-size:0.6rem;opacity:0.8\">' + block.size + 'K</span><button class=\"btn-release\" onclick=\"releaseProcess(' + index + ')\">✕</button>';
        } else {
            div.innerText = block.size > 50 ? block.size + 'K' : '';
            holes.push(block.size);
        }
        ramView.appendChild(div);
    });

    // Actualizar Dashboards
    document.getElementById('usedMem').innerText = used;
    document.getElementById('freeMem').innerText = TOTAL_RAM - used;
    document.getElementById('usedBar').style.width = (used / TOTAL_RAM * 100) + '%';
    
    // Fragmentación Externa: Suma de huecos no contiguos
    const frag = holes.length > 1 ? holes.reduce((a, b) => a + b, 0) : 0;
    document.getElementById('extFrag').innerText = frag;
}

// LÓGICA FIRST-FIT
function addProcess() {
    const nameInput = document.getElementById('procName');
    const sizeInput = document.getElementById('procSize');
    const name = nameInput.value || 'P' + Math.floor(Math.random()*100);
    const size = parseInt(sizeInput.value);

    if (!size || size <= 0 || size > TOTAL_RAM) {
        addLog('ERROR: Tamaño de proceso inválido.');
        return;
    }

    // Buscar el primer hueco que quepa (First-Fit)
    let idx = memory.findIndex(b => b.type === 'hole' && b.size >= size);

    if (idx !== -1) {
        let holeSize = memory[idx].size;
        // Dividimos la partición: Proceso + Nuevo Hueco sobrante
        memory.splice(idx, 1, 
            { id: name, size: size, type: 'process' }, 
            { id: null, size: holeSize - size, type: 'hole' }
        );
        memory = memory.filter(b => b.size > 0); // Eliminamos residuos de 0KB
        addLog('LOG: Inyectado proceso ' + name + ' [' + size + 'KB]');
        nameInput.value = ''; sizeInput.value = '';
    } else {
        addLog('ALERTA: Memoria insuficiente para ' + size + 'KB. Intente compactar.');
    }
    updateUI();
}

// LÓGICA DE COALESCENCIA (Fusión de huecos)
function releaseProcess(idx) {
    const pName = memory[idx].id;
    memory[idx] = { id: null, size: memory[idx].size, type: 'hole' };
    addLog('LOG: Liberado proceso ' + pName + '. Ejecutando coalescencia...');

    // Fusionar huecos adyacentes de forma iterativa
    for (let i = 0; i < memory.length - 1; i++) {
        if (memory[i].type === 'hole' && memory[i+1].type === 'hole') {
            memory[i].size += memory[i+1].size;
            memory.splice(i + 1, 1);
            i--; // Re-chequear misma posición
        }
    }
    updateUI();
}

// LÓGICA DE COMPACTACIÓN
function compactMemory() {
    addLog('CMD: Ejecutando compactación de memoria...');
    let procs = memory.filter(b => b.type === 'process');
    let totalUsed = procs.reduce((a, b) => a + b.size, 0);
    
    // Nueva estructura: Todos los procesos al inicio (direcciones bajas)
    memory = [...procs];
    
    // Un solo hueco gigante al final
    if (TOTAL_RAM - totalUsed > 0) {
        memory.push({ id: null, size: TOTAL_RAM - totalUsed, type: 'hole' });
    }
    
    setTimeout(() => {
        updateUI();
        addLog('CMD: Compactación exitosa. Fragmentación externa: 0KB');
    }, 300);
}

function addLog(m) {
    const l = document.getElementById('log');
    const time = new Date().toLocaleTimeString();
    l.innerHTML = '<div><span style=\"color:#6b7280\">[' + time + ']</span> ' + m + '</div>' + l.innerHTML;
}

updateUI();
