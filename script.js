// =============================================
// CONFIGURACIÓN
// =============================================
const CLAVE_STORAGE = 'taller_registros';

// =============================================
// INICIO — cuando carga la página
// =============================================
document.addEventListener('DOMContentLoaded', function () {

    // Conectar el formulario
    const formulario = document.getElementById('formulario-registro');
    formulario.addEventListener('submit', function (e) {
        e.preventDefault();
        procesarFormulario();
    });

    // Cerrar modal al hacer clic fuera
    document.getElementById('modal-fondo')
        .addEventListener('click', function (e) {
            if (e.target === this) cerrarModal();
        });

    // Mostrar inicio por defecto
    navegarA('seccion-inicio');
});

// =============================================
// NAVEGACIÓN
// =============================================
function navegarA(seccionId) {

    // Ocultar todas las secciones
    ['seccion-inicio', 'seccion-registro', 'seccion-panel']
        .forEach(id => {
            document.getElementById(id).classList.add('oculto');
        });

    // Quitar .activo de todos los links
    document.querySelectorAll('.nav-link')
        .forEach(link => link.classList.remove('activo'));

    // Mostrar la sección destino
    document.getElementById(seccionId).classList.remove('oculto');

    // Marcar el link activo
    const mapaLinks = {
        'seccion-inicio':    'nav-inicio',
        'seccion-registro':  'nav-registro',
        'seccion-panel':     'nav-panel'
    };
    const linkActivo = document.getElementById(mapaLinks[seccionId]);
    if (linkActivo) linkActivo.classList.add('activo');

    // Si va al panel, cargar datos
    if (seccionId === 'seccion-panel') {
        renderizarTabla();
    }

    // Scroll al inicio de la página
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =============================================
// FORMULARIO — procesar
// =============================================
function procesarFormulario() {

    const nombre       = document.getElementById('nombre').value.trim();
    const telefono     = document.getElementById('telefono').value.trim();
    const tipoVehiculo = document.getElementById('tipo-vehiculo').value;
    const placa        = document.getElementById('placa').value.trim().toUpperCase();
    const marca        = document.getElementById('marca').value.trim();
    const modelo       = document.getElementById('modelo').value.trim();
    const servicio     = document.getElementById('servicio').value;
    const descripcion  = document.getElementById('descripcion').value.trim();
    const estado       = document.getElementById('estado').value;
    const valor        = document.getElementById('valor').value;

    // Validaciones
    if (!nombre || !telefono || !tipoVehiculo || !placa || !servicio) {
        mostrarMensaje('error', 'Completa todos los campos obligatorios (*)');
        return;
    }

    if (!/^[0-9\s\-]+$/.test(telefono)) {
        mostrarMensaje('error', 'El teléfono solo puede contener números');
        return;
    }

    const placaLimpia = placa.replace(/\s/g, '');
    if (placaLimpia.length < 5 || placaLimpia.length > 7) {
        mostrarMensaje('error', 'La placa debe tener entre 5 y 7 caracteres');
        return;
    }

    if (valor !== '' && Number(valor) < 0) {
        mostrarMensaje('error', 'El valor no puede ser negativo');
        return;
    }

    // Crear el objeto registro
    const registro = {
        id:           Date.now(),
        fecha:        obtenerFecha(),
        nombre,
        telefono,
        tipoVehiculo,
        placa,
        marca,
        modelo,
        servicio,
        descripcion,
        estado,
        valor:        valor !== '' ? Number(valor) : 0
    };

    // Guardar y limpiar
    guardarRegistro(registro);
    limpiarFormulario();
    mostrarMensaje('exito', '¡Registro guardado! Puedes verlo en el Panel.');
}

// =============================================
// localStorage — CRUD completo
// =============================================

// CREATE — guardar nuevo registro
function guardarRegistro(registro) {
    const lista = obtenerRegistros();
    lista.unshift(registro);
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(lista));
}

// READ — leer todos los registros
function obtenerRegistros() {
    const datos = localStorage.getItem(CLAVE_STORAGE);
    return datos ? JSON.parse(datos) : [];
}

// UPDATE — guardar edición del modal
function guardarEdicion() {
    const id       = Number(document.getElementById('edit-id').value);
    const nombre   = document.getElementById('edit-nombre').value.trim();
    const telefono = document.getElementById('edit-telefono').value.trim();
    const servicio = document.getElementById('edit-servicio').value.trim();
    const estado   = document.getElementById('edit-estado').value;
    const valor    = document.getElementById('edit-valor').value;

    if (!nombre) {
        alert('El nombre no puede estar vacío');
        return;
    }

    const actualizados = obtenerRegistros().map(reg =>
        reg.id === id
            ? { ...reg, nombre, telefono, servicio, estado,
                valor: valor !== '' ? Number(valor) : 0 }
            : reg
    );

    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(actualizados));
    cerrarModal();
    renderizarTabla();
}

// DELETE — eliminar registro
function eliminarRegistro(id) {
    if (!confirm('¿Seguro que deseas eliminar este registro?')) return;

    const filtrados = obtenerRegistros().filter(reg => reg.id !== id);
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(filtrados));
    renderizarTabla();
}

// =============================================
// PANEL — renderizar tabla
// =============================================
function renderizarTabla() {

    const buscar = document.getElementById('filtro-buscar').value.toLowerCase();
    const estado = document.getElementById('filtro-estado').value;
    const tipo   = document.getElementById('filtro-tipo').value;

    let registros = obtenerRegistros();

    if (buscar) {
        registros = registros.filter(r =>
            r.nombre.toLowerCase().includes(buscar) ||
            r.placa.toLowerCase().includes(buscar)
        );
    }
    if (estado) registros = registros.filter(r => r.estado === estado);
    if (tipo)   registros = registros.filter(r => r.tipoVehiculo === tipo);

    const tbody = document.getElementById('tabla-cuerpo');

    if (registros.length === 0) {
        tbody.innerHTML = `
            <tr>
              <td colspan="8" class="tabla-vacia">
                No hay registros que mostrar.<br>
                <small>Registra el primer vehículo en "Registrar"</small>
              </td>
            </tr>`;
        actualizarEstadisticas();
        return;
    }

    const clases = {
        'Pendiente':  'badge-pendiente',
        'En proceso': 'badge-proceso',
        'Listo':      'badge-listo'
    };

    tbody.innerHTML = registros.map(r => `
        <tr>
          <td style="color:#888;font-size:12px">${r.fecha}</td>
          <td>
            <div style="font-weight:500">${r.nombre}</div>
            <div style="font-size:11px;color:#888">${r.telefono}</div>
          </td>
          <td>
            ${r.tipoVehiculo}
            ${r.marca  ? '· ' + r.marca  : ''}
            ${r.modelo ? r.modelo : ''}
          </td>
          <td style="font-family:monospace;color:#E8A317">${r.placa}</td>
          <td style="font-size:12px">${r.servicio}</td>
          <td>
            <span class="badge ${clases[r.estado] || 'badge-pendiente'}">
              ${r.estado}
            </span>
          </td>
          <td style="color:#4ade80">
            ${r.valor > 0 ? '$' + r.valor.toLocaleString('es-CO') : '—'}
          </td>
          <td>
            <button class="btn-tabla-editar"
                    onclick="abrirModal(${r.id})">Editar</button>
            <button class="btn-tabla-borrar"
                    onclick="eliminarRegistro(${r.id})">Borrar</button>
          </td>
        </tr>
    `).join('');

    actualizarEstadisticas();
}

// =============================================
// ESTADÍSTICAS
// =============================================
function actualizarEstadisticas() {
    const lista = obtenerRegistros();

    const total      = lista.length;
    const pendientes = lista.filter(r => r.estado === 'Pendiente').length;
    const enProceso  = lista.filter(r => r.estado === 'En proceso').length;
    const listos     = lista.filter(r => r.estado === 'Listo').length;
    const totalValor = lista.reduce((s, r) => s + (r.valor || 0), 0);

    document.getElementById('stats-fila').innerHTML = `
        <div class="stat-caja">
          <span class="stat-numero" style="color:white">${total}</span>
          <span class="stat-etiqueta">Total</span>
        </div>
        <div class="stat-caja">
          <span class="stat-numero" style="color:#E8A317">${pendientes}</span>
          <span class="stat-etiqueta">Pendientes</span>
        </div>
        <div class="stat-caja">
          <span class="stat-numero" style="color:#60a5fa">${enProceso}</span>
          <span class="stat-etiqueta">En proceso</span>
        </div>
        <div class="stat-caja">
          <span class="stat-numero" style="color:#4ade80">${listos}</span>
          <span class="stat-etiqueta">Listos</span>
        </div>
        <div class="stat-caja">
          <span class="stat-numero"
                style="color:#4ade80;font-size:18px;padding-top:5px">
            $${totalValor.toLocaleString('es-CO')}
          </span>
          <span class="stat-etiqueta">Facturado</span>
        </div>
    `;
}

// =============================================
// MODAL
// =============================================
function abrirModal(id) {
    const reg = obtenerRegistros().find(r => r.id === id);
    if (!reg) return;

    document.getElementById('edit-id').value       = reg.id;
    document.getElementById('edit-nombre').value   = reg.nombre;
    document.getElementById('edit-telefono').value = reg.telefono;
    document.getElementById('edit-servicio').value = reg.servicio;
    document.getElementById('edit-estado').value   = reg.estado;
    document.getElementById('edit-valor').value    = reg.valor;

    document.getElementById('modal-fondo').classList.add('abierto');
}

function cerrarModal() {
    document.getElementById('modal-fondo').classList.remove('abierto');
}

// =============================================
// UTILIDADES
// =============================================
function mostrarMensaje(tipo, texto) {
    const exito = document.getElementById('mensaje-exito');
    const error = document.getElementById('mensaje-error');

    exito.style.display = 'none';
    error.style.display = 'none';

    if (tipo === 'exito') {
        exito.textContent = '✓ ' + texto;
        exito.style.display = 'block';
        setTimeout(() => exito.style.display = 'none', 4000);
    } else {
        error.textContent = '✗ ' + texto;
        error.style.display = 'block';
        setTimeout(() => error.style.display = 'none', 4000);
    }
}

function limpiarFormulario() {
    ['nombre','telefono','placa','marca','modelo','descripcion','valor']
        .forEach(id => document.getElementById(id).value = '');

    document.getElementById('tipo-vehiculo').selectedIndex = 0;
    document.getElementById('servicio').selectedIndex      = 0;
    document.getElementById('estado').value                = 'Pendiente';
}

function obtenerFecha() {
    const h = new Date();
    const d = String(h.getDate()).padStart(2, '0');
    const m = String(h.getMonth() + 1).padStart(2, '0');
    return `${d}/${m}/${h.getFullYear()}`;
}