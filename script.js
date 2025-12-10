const tablaBody = document.getElementById("tabla-body");

// Opciones reutilizables
const CATEGORIAS = ["Lácteos","Embutidos","Conservas","Bebidas","Carnes","Frutas y Verduras","Snacks","Postres","Otros"];
const UNIDADES = ["unidades","paquetes","bolsas","litros","kg","g"];
const ESTADOS = ["Stock","Empezado","Casi Agotado","Agotado"];
const UBICACIONES = ["Nevera","Congelador","Despensa"];

let inventario = [];
let searchQuery = '';
try {
  const stored = localStorage.getItem("inventario");
  inventario = stored ? JSON.parse(stored) : [];
} catch (e) {
  inventario = [];
}

function formatDateToDisplay(iso) {
  if (!iso) return '';
  if (typeof iso === 'string' && iso.indexOf('-') !== -1) {
    const parts = iso.split('-');
    if (parts.length === 3) {
      return `${parts[2].padStart(2,'0')}/${parts[1].padStart(2,'0')}/${parts[0]}`;
    }
  }
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
}

function optionElements(arr, selected, includeEmpty = true, emptyLabel = '--') {
  let out = '';
  if (includeEmpty) out += `<option value="">${emptyLabel}</option>`;
  arr.forEach(a => {
    out += `<option value="${a}" ${a === selected ? 'selected' : ''}>${a}</option>`;
  });
  return out;
}

function render() {
  const fragment = document.createDocumentFragment();
  const q = (searchQuery || '').trim().toLowerCase();
  inventario.forEach((item, index) => {
    if (q && !(String(item.nombre || '').toLowerCase().includes(q))) return;
    const tr = document.createElement("tr");
    tr.dataset.index = index;
    const displayDate = item.caducidad ? formatDateToDisplay(item.caducidad) : '';
    const comprarChecked = item.comprar ? 'checked' : '';
    tr.innerHTML = `
      <td>${item.nombre}</td>
      <td>
        <select onchange="cambiarCampo(${index}, 'categoria', this.value)">${optionElements(CATEGORIAS, item.categoria)}</select>
      </td>
      <td style="text-align:center">
          <div class="qty-controls">
            <button class="qty-btn dec" data-action="decrementar" data-index="${index}" title="Disminuir">−</button>
            <span class="qty-value">${item.cantidad ?? ''}</span>
            <button class="qty-btn inc" data-action="incrementar" data-index="${index}" title="Aumentar">+</button>
          </div>
      </td>
      <td>
        <select onchange="cambiarCampo(${index}, 'unidad', this.value)">${optionElements(UNIDADES, item.unidad)}</select>
      </td>
      <td>
        <select onchange="cambiarEstado(${index}, this.value)">${optionElements(ESTADOS, item.estado, false)}</select>
      </td>
      <td>
        <select onchange="cambiarCampo(${index}, 'ubicacion', this.value)">${optionElements(UBICACIONES, item.ubicacion)}</select>
      </td>
      <td style="text-align:center"><input type="checkbox" ${comprarChecked} onchange="cambiarComprar(${index}, this.checked)" /></td>
      <td>${displayDate}</td>
      <td>
        <button class="icon-btn del" data-action="eliminar" data-index="${index}" title="Eliminar" aria-label="Eliminar">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
        </button>
      </td>
    `;
    fragment.appendChild(tr);
  });
  tablaBody.innerHTML = '';
  tablaBody.appendChild(fragment);
}

function guardar() {
  localStorage.setItem("inventario", JSON.stringify(inventario));
}

function saveAndRender() {
  guardar();
  render();
}

// Exportar inventario como JSON descargable
function exportInventario() {
  try {
    const data = JSON.stringify(inventario, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inventario.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch (err) {
    alert('Error al exportar: ' + err.message);
  }
}

// Manejar importación desde archivo JSON
function handleImportFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!Array.isArray(parsed)) {
        alert('JSON inválido: se esperaba un array de items');
        return;
      }
      if (!confirm('Reemplazar el inventario actual con los datos importados?')) return;
      inventario = parsed;
      saveAndRender();
      alert('Importación completada.');
    } catch (err) {
      alert('Error al parsear JSON: ' + err.message);
    }
  };
  reader.readAsText(file);
}

function agregar() {
  const nombre = document.getElementById("nombre").value.trim();
  const cantidadRaw = document.getElementById("cantidad").value;
  if (!nombre || cantidadRaw === "") return;
  const cantidad = parseInt(cantidadRaw, 10);
  if (isNaN(cantidad)) return;

  const nuevo = {
    nombre,
    categoria: document.getElementById("categoria").value.trim(),
    cantidad: cantidad,
    unidad: document.getElementById("unidad").value.trim(),
    estado: document.getElementById("estado").value.trim(),
    ubicacion: document.getElementById("ubicacion").value.trim(),
    comprar: false,
    caducidad: document.getElementById("caducidad").value
  };

  // Sincronizar cantidad y estado al crear
  if (nuevo.estado === 'Agotado') {
    nuevo.cantidad = 0;
    nuevo.comprar = true;
  } else if (nuevo.estado === 'Casi Agotado') {
    nuevo.comprar = true;
  } else if (nuevo.cantidad === 0) {
    nuevo.estado = 'Agotado';
    nuevo.comprar = true;
  }

  inventario.push(nuevo);
  saveAndRender();

  document.getElementById("nombre").value = "";
  document.getElementById("cantidad").value = "";
}

function eliminar(index) {
  if (!confirm(`Eliminar "${inventario[index].nombre}"?`)) return;
  inventario.splice(index, 1);
  saveAndRender();
}

// Campos en orden de columnas (excepto Acciones)
const _fields = ['nombre','categoria','cantidad','unidad','estado','ubicacion','comprar','caducidad'];

tablaBody.addEventListener('dblclick', function(e){
  const td = e.target.closest('td');
  if (!td) return;
  const tr = td.closest('tr');
  if (!tr) return;
  const row = parseInt(tr.dataset.index, 10);
  const col = Array.from(tr.children).indexOf(td);
  // Permitir edición por doble click en la columna Producto (col 0) y Caducidad (campo 'caducidad')
  const field = _fields[col];
  if (col !== 0 && field !== 'caducidad') return;
  handleEditCell(row, col, td);
});

// Delegación de eventos para botones (incrementar, decrementar, eliminar)
tablaBody.addEventListener('click', function(e){
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const action = btn.getAttribute('data-action');
  const idx = parseInt(btn.getAttribute('data-index'), 10);
  if (action === 'incrementar') incrementar(idx);
  else if (action === 'decrementar') decrementar(idx);
  else if (action === 'eliminar') eliminar(idx);
});

// Listener para botón Agregar y poblado inicial de selects del formulario
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('btn-agregar');
  if (btn) btn.addEventListener('click', agregar);
  // Poblar selects del formulario a partir de las constantes (evita repetir código)
  const selects = [
    { id: 'categoria', opts: CATEGORIAS, label: '-- Categoría --' },
    { id: 'unidad', opts: UNIDADES, label: '-- Unidad --' },
    { id: 'estado', opts: ESTADOS, label: '-- Estado --' },
    { id: 'ubicacion', opts: UBICACIONES, label: '-- Ubicación --' }
  ];
  selects.forEach(s => {
    const el = document.getElementById(s.id);
    if (el) el.innerHTML = optionElements(s.opts, '', true, s.label);
  });
  // Enlazar búsqueda por producto
  const fBuscar = document.getElementById('buscar');
  if (fBuscar) {
    fBuscar.addEventListener('input', (e) => {
      searchQuery = e.target.value || '';
      render();
    });
  }
  // Enlazar export/import
  const btnExport = document.getElementById('btn-export');
  const btnImport = document.getElementById('btn-import');
  const fileImport = document.getElementById('file-import');
  if (btnExport) btnExport.addEventListener('click', exportInventario);
  if (btnImport && fileImport) {
    btnImport.addEventListener('click', () => fileImport.click());
    fileImport.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) handleImportFile(f);
      fileImport.value = '';
    });
  }
});

function handleEditCell(row, col, td) {
  const field = _fields[col];
  const item = inventario[row];
  if (!field || !item) return;

  // Estado ya es select en render: solo enfocarlo
  if (field === 'estado') {
    const sel = td.querySelector('select');
    if (sel) sel.focus();
    return;
  }

  // Cantidad: input number
  if (field === 'cantidad') {
    const input = document.createElement('input');
    input.type = 'number';
    input.step = '1';
    input.min = '0';
    input.value = parseInt(item.cantidad,10) || 0;
    input.style.width = '70px';
    td.innerHTML = '';
    td.appendChild(input);
    input.focus();
    input.select();
    const save = () => {
      const v = parseInt(input.value, 10);
      updateCantidad(row, isNaN(v) ? 0 : v);
    };
    input.addEventListener('blur', save);
    input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') input.blur(); if (ev.key === 'Escape') render(); });
    return;
  }

  // Caducidad: date input
  if (field === 'caducidad') {
    const input = document.createElement('input');
    input.type = 'date';
    input.value = item.caducidad || '';
    td.innerHTML = '';
    td.appendChild(input);
    input.focus();
    const save = () => { inventario[row].caducidad = input.value; saveAndRender(); };
    input.addEventListener('blur', save);
    input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') input.blur(); if (ev.key === 'Escape') render(); });
    return;
  }

  // Texto genérico: nombre, categoria, unidad, ubicacion
  const input = document.createElement('input');
  input.type = 'text';
  input.value = item[field] || '';
  td.innerHTML = '';
  td.appendChild(input);
  input.focus();
  input.select();
  const saveText = () => { inventario[row][field] = input.value.trim(); saveAndRender(); };
  input.addEventListener('blur', saveText);
  input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') input.blur(); if (ev.key === 'Escape') render(); });
}

function cambiarEstado(index, valor) {
  if (!inventario[index]) return;
  const previo = inventario[index].estado;
  inventario[index].estado = valor;
  if (valor === 'Agotado') {
    inventario[index].cantidad = 0;
    inventario[index].comprar = true;
  } else if (valor === 'Casi Agotado') {
    inventario[index].comprar = true;
  } else {
    if (previo === 'Agotado' && valor !== 'Agotado') {
      inventario[index].cantidad = (parseInt(inventario[index].cantidad, 10) || 0) + 1;
    }
  }
  saveAndRender();
}

function cambiarCampo(index, campo, valor) {
  if (!inventario[index]) return;
  if (campo === 'cantidad') {
    updateCantidad(index, parseInt(valor, 10) || 0);
    return;
  }
  inventario[index][campo] = valor;
  saveAndRender();
}

function updateCantidad(index, newCantidad) {
  if (!inventario[index]) return;
  const n = parseInt(newCantidad, 10) || 0;
  inventario[index].cantidad = n;
  if (n === 0) {
    inventario[index].estado = 'Agotado';
    inventario[index].comprar = true;
  } else {
    if (inventario[index].estado === 'Agotado') inventario[index].estado = 'Stock';
  }
  saveAndRender();
}

function cambiarComprar(index, checked) {
  if (!inventario[index]) return;
  inventario[index].comprar = !!checked;
  saveAndRender();
}

function incrementar(index) {
  const item = inventario[index];
  const current = parseInt(item.cantidad, 10) || 0;
  const next = current + 1;
  updateCantidad(index, next);
}

function decrementar(index) {
  const item = inventario[index];
  const current = parseInt(item.cantidad, 10) || 0;
  const next = Math.max(0, current - 1);
  updateCantidad(index, next);
}

// Render inicial
render();
