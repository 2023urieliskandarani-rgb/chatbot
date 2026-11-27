// Variables globales de conversación
let arbolDecision = {};
let estiloElegido = '';

// Referencias del DOM
const zonaMensajes = document.getElementById('zona-de-mensajes');
const ingresoMensajes = document.getElementById('ingreso-de-mensajes');

// Inicializar la app
document.addEventListener('DOMContentLoaded', () => {
    cargarArbolDecision();
});

// Cargar el árbol desde JSON con fetch
function cargarArbolDecision() {
    fetch('arbol_decision.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('Respuesta de red no ok');
            }
            return response.json();
        })
        .then(data => {
            arbolDecision = data;
            irANodo('inicio');
        })
        .catch(error => {
            console.error('Error al cargar JSON:', error);
            mostrarMensajeErrorServidor();
        });
}

// Mensaje de error si se abre sin servidor local
function mostrarMensajeErrorServidor() {
    zonaMensajes.innerHTML = '';
    ingresoMensajes.innerHTML = '';

    const errorDiv = document.createElement('div');
    errorDiv.className = 'mensaje bot';
    errorDiv.style.backgroundColor = '#ff4757';
    errorDiv.textContent = 'Abrí el proyecto con Live Server o un servidor local para que pueda leer arbol_decision.json.';

    zonaMensajes.appendChild(errorDiv);
}

// Navegación entre nodos del árbol
function irANodo(idNodo) {
    // Limpiar memoria si se reinicia desde cero
    if (idNodo === 'inicio') {
        estiloElegido = '';
    }

    const nodo = arbolDecision[idNodo];
    if (!nodo) return;

    // Personalizar texto reemplazando la variable {estilo}
    let textoBot = nodo.texto;
    if (estiloElegido && textoBot.includes('{estilo}')) {
        textoBot = textoBot.replace('{estilo}', estiloElegido);
    }

    agregarMensajeBot(textoBot);
    ingresoMensajes.innerHTML = '';

    // Renderizar únicamente botones de opciones
    if (nodo.opciones && nodo.opciones.length > 0) {
        nodo.opciones.forEach(opcion => {
            const boton = document.createElement('button');
            boton.className = 'opcion-btn';

            if (opcion.siguiente === 'fin' || opcion.texto.includes('Terminar')) {
                boton.classList.add('salir');
            }

            boton.textContent = opcion.texto;
            boton.addEventListener('click', () => {
                agregarMensajeUsuario(opcion.texto);

                // Guardar la elección de estilo en memoria
                if (opcion.guardarEstilo) {
                    estiloElegido = opcion.guardarEstilo;
                }

                irANodo(opcion.siguiente);
            });
            ingresoMensajes.appendChild(boton);
        });
    }
}

function agregarMensajeBot(texto) {
    const msj = document.createElement('div');
    msj.className = 'mensaje bot';
    msj.textContent = texto;
    zonaMensajes.appendChild(msj);
    zonaMensajes.scrollTop = zonaMensajes.scrollHeight;
}

function agregarMensajeUsuario(texto) {
    const msj = document.createElement('div');
    msj.className = 'mensaje usuario';
    msj.textContent = texto;
    zonaMensajes.appendChild(msj);
    zonaMensajes.scrollTop = zonaMensajes.scrollHeight;
}
