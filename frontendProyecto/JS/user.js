// user.js - Manejo de autenticación de usuarios en el frontend

class UserManager {
  constructor() {
    this.baseURL = 'http://localhost:3000/api';
    this.currentUser = null;
    this.init();
  }

  init() {
    // Cargar usuario desde localStorage si existe
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
    }
  }

  // Registrar nuevo usuario
  async register(nombre, correo, password) {
    try {
      const response = await fetch(`${this.baseURL}/users/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ nombre, correo, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error en el registro');
      }

      return data;
    } catch (error) {
      console.error('Error en registro:', error);
      throw error;
    }
  }

  // Iniciar sesión
  async login(correo, password) {
    try {
      const response = await fetch(`${this.baseURL}/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ correo, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error en el login');
      }

      // Guardar usuario en localStorage
      this.currentUser = data;
      localStorage.setItem('currentUser', JSON.stringify(data));

      return data;
    } catch (error) {
      console.error('Error en login:', error);
      throw error;
    }
  }

  // Cerrar sesión
  logout() {
    this.currentUser = null;
    localStorage.removeItem('currentUser');
  }

  // Obtener usuario actual
  getCurrentUser() {
    return this.currentUser;
  }

  // Verificar si está autenticado
  isAuthenticated() {
    return this.currentUser !== null;
  }

  // Obtener token para requests autenticados
  getToken() {
    return this.currentUser ? this.currentUser.token : null;
  }
}

// Instancia global
const userManager = new UserManager();

// Funciones de utilidad para el DOM
function showAlert(message, type = 'info') {
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
  alertDiv.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;
  document.body.insertBefore(alertDiv, document.body.firstChild);

  // Auto-remover después de 5 segundos
  setTimeout(() => {
    if (alertDiv.parentNode) {
      alertDiv.remove();
    }
  }, 5000);
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
  // Si estamos en Inicio.html, configurar los formularios
  if (document.querySelector('#loginForm')) {
    setupLoginForm();
  }

  if (document.querySelector('#registroModal')) {
    setupRegisterForm();
  }

  // Actualizar UI según estado de autenticación
  updateAuthUI();
});

function setupLoginForm() {
  const loginForm = document.querySelector('#loginForm');
  if (!loginForm) return;

  loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const email = document.querySelector('#loginEmail').value;
    const password = document.querySelector('#loginPassword').value;

    try {
      const user = await userManager.login(email, password);
      showAlert(`¡Bienvenido, ${user.nombre}!`, 'success');

      // Redirigir a la página principal
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    } catch (error) {
      showAlert(error.message, 'danger');
    }
  });
}

function setupRegisterForm() {
  const registerForm = document.querySelector('#registerForm');
  if (!registerForm) return;

  registerForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const nombre = document.querySelector('#registerNombre').value;
    const correo = document.querySelector('#registerCorreo').value;
    const password = document.querySelector('#registerPassword').value;

    try {
      const user = await userManager.register(nombre, correo, password);
      showAlert(`¡Registro exitoso! Bienvenido, ${user.nombre}`, 'success');

      // Cerrar modal y resetear formulario
      const modal = bootstrap.Modal.getInstance(document.querySelector('#registroModal'));
      modal.hide();
      registerForm.reset();

      // Opcional: auto-login después del registro
      // await userManager.login(correo, password);
    } catch (error) {
      showAlert(error.message, 'danger');
    }
  });
}

function updateAuthUI() {
  const currentUser = userManager.getCurrentUser();

  // Actualizar elementos que dependen del estado de autenticación
  const loginBtn = document.querySelector('a[href="Inicio.html"]');
  const userInfo = document.querySelector('#userInfo');

  if (currentUser) {
    if (loginBtn) {
      loginBtn.textContent = `Hola, ${currentUser.nombre}`;
      loginBtn.href = '#'; // O cambiar a perfil
    }

    // Agregar botón de logout si no existe
    if (!document.querySelector('#logoutBtn')) {
      const logoutBtn = document.createElement('a');
      logoutBtn.id = 'logoutBtn';
      logoutBtn.className = 'btn btn-outline-light me-2';
      logoutBtn.textContent = 'Cerrar Sesión';
      logoutBtn.href = '#';
      logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        userManager.logout();
        showAlert('Sesión cerrada', 'info');
        setTimeout(() => location.reload(), 1000);
      });

      if (loginBtn && loginBtn.parentNode) {
        loginBtn.parentNode.insertBefore(logoutBtn, loginBtn);
      }
    }
  }
}