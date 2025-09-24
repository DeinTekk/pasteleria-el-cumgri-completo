// Gestión de perfil de usuario - perfil.js

// Variables globales
let usuarioActual = null;
let datosOriginales = {};

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    usuarioActual = JSON.parse(localStorage.getItem('usuarioActualElCumgri') || 'null');
});

// Gestión de tabs
function mostrarTab(tabName) {
    // Ocultar todos los tabs
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // Remover clase active de todos los botones
    const buttons = document.querySelectorAll('.tab-button');
    buttons.forEach(button => button.classList.remove('active'));
    
    // Mostrar tab seleccionado
    document.getElementById(`tab-${tabName}`).classList.add('active');
    
    // Activar botón correspondiente
    event.target.classList.add('active');
}

// Cargar regiones para el perfil
function cargarRegiones() {
    const selectRegion = document.getElementById('regionPerfil');
    if (!selectRegion) return;
    
    selectRegion.innerHTML = '<option value="">Seleccionar región</option>';
    
    regiones.forEach(region => {
        const option = document.createElement('option');
        option.value = region.id;
        option.textContent = region.nombre;
        selectRegion.appendChild(option);
    });
}

// Cargar comunas según región seleccionada
function cargarComunasPerfil() {
    const regionId = parseInt(document.getElementById('regionPerfil').value);
    const selectComuna = document.getElementById('comunaPerfil');
    
    selectComuna.innerHTML = '<option value="">Seleccionar comuna</option>';
    
    if (regionId) {
        const regionSeleccionada = regiones.find(r => r.id === regionId);
        if (regionSeleccionada) {
            regionSeleccionada.comunas.forEach(comuna => {
                const option = document.createElement('option');
                option.value = comuna;
                option.textContent = comuna;
                selectComuna.appendChild(option);
            });
        }
    }
}

// Cargar datos del perfil
function cargarDatosPerfil() {
    if (!usuarioActual) return;
    
    // Cargar datos básicos
    document.getElementById('runPerfil').value = usuarioActual.run || '';
    document.getElementById('nombrePerfil').value = usuarioActual.nombre || '';
    document.getElementById('apellidosPerfil').value = usuarioActual.apellidos || '';
    document.getElementById('emailPerfil').value = usuarioActual.email || '';
    document.getElementById('fechaNacimientoPerfil').value = usuarioActual.fechaNacimiento || '';
    document.getElementById('telefonoPerfil').value = usuarioActual.telefono || '';
    
    // Cargar ubicación
    if (usuarioActual.region) {
        document.getElementById('regionPerfil').value = usuarioActual.region;
        cargarComunasPerfil();
        setTimeout(() => {
            if (usuarioActual.comuna) {
                document.getElementById('comunaPerfil').value = usuarioActual.comuna;
            }
        }, 100);
    }
    
    document.getElementById('direccionPerfil').value = usuarioActual.direccion || '';
    
    // Guardar datos originales para cancelar edición
    datosOriginales = { ...usuarioActual };
}

// Actualizar perfil
function actualizarPerfil(event) {
    event.preventDefault();
    
    if (!usuarioActual) return false;
    
    // Obtener datos del formulario
    const formData = new FormData(event.target);
    const datosActualizados = Object.fromEntries(formData.entries());
    
    // Validar datos requeridos
    if (!datosActualizados.nombre || !datosActualizados.apellidos || 
        !datosActualizados.region || !datosActualizados.comuna || 
        !datosActualizados.direccion) {
        mostrarMensajeError('Por favor completa todos los campos requeridos');
        return false;
    }
    
    // Actualizar datos del usuario
    Object.assign(usuarioActual, datosActualizados);
    usuarioActual.fechaActualizacion = new Date().toISOString();
    
    // Actualizar en localStorage
    localStorage.setItem('usuarioActualElCumgri', JSON.stringify(usuarioActual));
    
    // Actualizar en la lista de usuarios
    const usuarios = JSON.parse(localStorage.getItem('usuariosElCumgri') || '[]');
    const indiceUsuario = usuarios.findIndex(u => u.id === usuarioActual.id);
    if (indiceUsuario !== -1) {
        usuarios[indiceUsuario] = { ...usuarioActual };
        localStorage.setItem('usuariosElCumgri', JSON.stringify(usuarios));
    }
    
    mostrarMensajeExito('Información actualizada correctamente');
    datosOriginales = { ...usuarioActual };
    
    return false;
}

// Cancelar edición
function cancelarEdicion() {
    if (confirm('¿Estás seguro de que deseas cancelar los cambios?')) {
        // Restaurar datos originales
        Object.assign(usuarioActual, datosOriginales);
        cargarDatosPerfil();
    }
}

// Cargar preferencias de compra
function cargarPreferencias() {
    if (!usuarioActual || !usuarioActual.preferencias) return;
    
    const preferencias = usuarioActual.preferencias;
    
    // Cargar categorías favoritas
    if (preferencias.categoriasFavoritas) {
        preferencias.categoriasFavoritas.forEach(categoria => {
            const checkbox = document.querySelector(`input[name="categoriasFavoritas"][value="${categoria}"]`);
            if (checkbox) checkbox.checked = true;
        });
    }
    
    // Cargar sabores favoritos
    if (preferencias.saboresFavoritos) {
        const selectSabores = document.getElementById('saboresFavoritos');
        Array.from(selectSabores.options).forEach(option => {
            if (preferencias.saboresFavoritos.includes(option.value)) {
                option.selected = true;
            }
        });
    }
    
    // Cargar rango de precios
    if (preferencias.rangoPrecios) {
        document.getElementById('rangoPrecios').value = preferencias.rangoPrecios;
    }
    
    // Cargar notificaciones
    if (preferencias.notificaciones) {
        preferencias.notificaciones.forEach(notif => {
            const checkbox = document.querySelector(`input[name="notificaciones"][value="${notif}"]`);
            if (checkbox) checkbox.checked = true;
        });
    }
}

// Actualizar preferencias
function actualizarPreferencias(event) {
    event.preventDefault();
    
    if (!usuarioActual) return false;
    
    const formData = new FormData(event.target);
    
    // Obtener categorías favoritas
    const categoriasFavoritas = Array.from(document.querySelectorAll('input[name="categoriasFavoritas"]:checked'))
        .map(cb => cb.value);
    
    // Obtener sabores favoritos
    const saboresFavoritos = Array.from(document.getElementById('saboresFavoritos').selectedOptions)
        .map(option => option.value);
    
    // Obtener notificaciones
    const notificaciones = Array.from(document.querySelectorAll('input[name="notificaciones"]:checked'))
        .map(cb => cb.value);
    
    // Crear objeto de preferencias
    const preferencias = {
        categoriasFavoritas,
        saboresFavoritos,
        rangoPrecios: formData.get('rangoPrecios'),
        notificaciones,
        fechaActualizacion: new Date().toISOString()
    };
    
    // Actualizar usuario
    usuarioActual.preferencias = preferencias;
    localStorage.setItem('usuarioActualElCumgri', JSON.stringify(usuarioActual));
    
    // Actualizar en la lista de usuarios
    const usuarios = JSON.parse(localStorage.getItem('usuariosElCumgri') || '[]');
    const indiceUsuario = usuarios.findIndex(u => u.id === usuarioActual.id);
    if (indiceUsuario !== -1) {
        usuarios[indiceUsuario] = { ...usuarioActual };
        localStorage.setItem('usuariosElCumgri', JSON.stringify(usuarios));
    }
    
    mostrarMensajeExito('Preferencias guardadas correctamente');
    
    return false;
}

// Cargar historial de pedidos
function cargarHistorialPedidos() {
    const container = document.getElementById('historialPedidos');
    if (!container || !usuarioActual) return;
    
    // Obtener pedidos del usuario (simulado)
    const pedidos = JSON.parse(localStorage.getItem(`pedidos_${usuarioActual.id}`) || '[]');
    
    if (pedidos.length === 0) {
        container.innerHTML = `
            <div class="text-center">
                <h3>No tienes pedidos anteriores</h3>
                <p class="text-secondary">¡Realiza tu primera compra y aparecerá aquí!</p>
                <a href="productos.html" class="btn btn-primary">Ver Productos</a>
            </div>
        `;
        return;
    }
    
    container.innerHTML = pedidos.map(pedido => `
        <div class="pedido-item">
            <div class="pedido-header">
                <div>
                    <div class="pedido-numero">Pedido #${pedido.numero}</div>
                    <div class="pedido-fecha">${formatearFecha(pedido.fecha)}</div>
                </div>
                <div class="pedido-estado ${pedido.estado === 'entregado' ? 'estado-entregado' : 'estado-pendiente'}">
                    ${pedido.estado.toUpperCase()}
                </div>
            </div>
            <div class="pedido-productos">
                ${pedido.productos.map(producto => `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                        <span>${producto.nombre} (x${producto.cantidad})</span>
                        <span>${formatearPrecio(producto.precio * producto.cantidad)}</span>
                    </div>
                `).join('')}
            </div>
            <div style="border-top: 1px solid #eee; padding-top: 1rem; margin-top: 1rem;">
                <div style="display: flex; justify-content: space-between; font-weight: 600;">
                    <span>Total:</span>
                    <span>${formatearPrecio(pedido.total)}</span>
                </div>
            </div>
            <div style="margin-top: 1rem;">
                <button class="btn btn-secondary btn-sm" onclick="verDetallePedido('${pedido.id}')">
                    Ver Detalle
                </button>
                <button class="btn btn-primary btn-sm" onclick="repetirPedido('${pedido.id}')">
                    Repetir Pedido
                </button>
            </div>
        </div>
    `).join('');
}

// Cargar descuentos activos
function cargarDescuentosActivos() {
    const container = document.getElementById('descuentosActivos');
    if (!container || !usuarioActual) return;
    
    const descuentos = [];
    
    // Verificar descuento por edad
    if (usuarioActual.fechaNacimiento) {
        const edad = calcularEdad(usuarioActual.fechaNacimiento);
        if (edad >= 50) {
            descuentos.push({
                tipo: 'edad',
                titulo: 'Descuento Adulto Mayor',
                descripcion: '50% de descuento en todos los productos',
                porcentaje: 50,
                activo: true,
                vencimiento: null
            });
        }
    }
    
    // Verificar código FELICES50
    if (usuarioActual.codigoDescuento === 'FELICES50') {
        descuentos.push({
            tipo: 'codigo',
            titulo: 'Código FELICES50',
            descripcion: '10% de descuento de por vida',
            porcentaje: 10,
            activo: true,
            vencimiento: null
        });
    }
    
    // Verificar estudiante Duoc
    if (usuarioActual.email && usuarioActual.email.endsWith('@duoc.cl')) {
        const esCumpleanos = usuarioActual.fechaNacimiento && esCumpleanos(usuarioActual.fechaNacimiento);
        descuentos.push({
            tipo: 'estudiante',
            titulo: 'Estudiante Duoc',
            descripcion: esCumpleanos ? 'Torta gratis por tu cumpleaños' : 'Torta gratis en tu cumpleaños',
            porcentaje: esCumpleanos ? 100 : 0,
            activo: esCumpleanos,
            vencimiento: esCumpleanos ? 'Hoy' : 'En tu cumpleaños'
        });
    }
    
    if (descuentos.length === 0) {
        container.innerHTML = `
            <div class="text-center">
                <h3>No tienes descuentos activos</h3>
                <p class="text-secondary">Mantente atento a nuestras promociones especiales</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = descuentos.map(descuento => `
        <div class="descuento-item ${descuento.activo ? 'descuento-activo' : 'descuento-vencido'}">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                <h3 style="margin: 0; color: var(--color-chocolate);">${descuento.titulo}</h3>
                <span style="font-size: 1.5rem; font-weight: 700; color: var(--color-rosa-suave);">
                    ${descuento.porcentaje}% OFF
                </span>
            </div>
            <p style="margin-bottom: 0.5rem;">${descuento.descripcion}</p>
            ${descuento.vencimiento ? `
                <small class="text-secondary">
                    ${descuento.activo ? 'Válido hasta:' : 'Disponible:'} ${descuento.vencimiento}
                </small>
            ` : ''}
            ${descuento.activo ? `
                <div style="margin-top: 1rem;">
                    <span style="background: #e8f5e8; color: #2e7d32; padding: 0.25rem 0.75rem; border-radius: 15px; font-size: 0.8rem; font-weight: 600;">
                        ACTIVO
                    </span>
                </div>
            ` : ''}
        </div>
    `).join('');
}

// Funciones auxiliares
function verDetallePedido(pedidoId) {
    // Implementar vista detallada del pedido
    alert(`Ver detalle del pedido ${pedidoId} - Funcionalidad por implementar`);
}

function repetirPedido(pedidoId) {
    // Implementar repetir pedido
    if (confirm('¿Deseas agregar todos los productos de este pedido al carrito?')) {
        alert(`Repetir pedido ${pedidoId} - Funcionalidad por implementar`);
    }
}

function formatearFecha(fecha) {
    return new Date(fecha).toLocaleDateString('es-CL', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function calcularEdad(fechaNacimiento) {
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
        edad--;
    }
    
    return edad;
}

function esCumpleanos(fechaNacimiento) {
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    
    return hoy.getMonth() === nacimiento.getMonth() && 
           hoy.getDate() === nacimiento.getDate();
}

function formatearPrecio(precio) {
    return new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP'
    }).format(precio);
}

function mostrarMensajeExito(mensaje) {
    // Crear elemento de mensaje
    const messageDiv = document.createElement('div');
    messageDiv.className = 'mensaje-exito';
    messageDiv.textContent = mensaje;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 1rem 2rem;
        border-radius: 5px;
        z-index: 10000;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    `;
    
    document.body.appendChild(messageDiv);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        document.body.removeChild(messageDiv);
    }, 3000);
}

function mostrarMensajeError(mensaje) {
    // Crear elemento de mensaje
    const messageDiv = document.createElement('div');
    messageDiv.className = 'mensaje-error';
    messageDiv.textContent = mensaje;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #f44336;
        color: white;
        padding: 1rem 2rem;
        border-radius: 5px;
        z-index: 10000;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    `;
    
    document.body.appendChild(messageDiv);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        document.body.removeChild(messageDiv);
    }, 3000);
}
