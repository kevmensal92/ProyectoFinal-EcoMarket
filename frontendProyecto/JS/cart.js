// cart.js - Manejo del carrito de compras en el frontend

class CartManager {
  constructor() {
    this.baseURL = 'http://localhost:3000/api';
    this.cartItems = [];
    this.init();
  }

  init() {
    // Cargar carrito desde localStorage si existe (como respaldo)
    const savedCart = localStorage.getItem('cartItems');
    if (savedCart) {
      this.cartItems = JSON.parse(savedCart);
    }
  }

  // Agregar producto al carrito
  async addToCart(productId, cantidad = 1, nombreProducto = '', precioUnitario = 0) {
    const currentUser = window.userManager ? window.userManager.getCurrentUser() : null;

    if (!currentUser) {
      throw new Error('Debes iniciar sesión para agregar productos al carrito');
    }

    try {
      const response = await fetch(`${this.baseURL}/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentUser.token}`
        },
        body: JSON.stringify({
          userId: currentUser.id,
          productId,
          cantidad,
          nombreProducto,
          precioUnitario
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error agregando al carrito');
      }

      // Actualizar carrito local
      await this.loadCart();

      return data;
    } catch (error) {
      console.error('Error agregando al carrito:', error);
      throw error;
    }
  }

  // Cargar carrito desde el servidor
  async loadCart() {
    const currentUser = window.userManager ? window.userManager.getCurrentUser() : null;

    if (!currentUser) {
      this.cartItems = [];
      return;
    }

    try {
      const response = await fetch(`${this.baseURL}/cart/${currentUser.id}`, {
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      });

      if (response.ok) {
        this.cartItems = await response.json();
        localStorage.setItem('cartItems', JSON.stringify(this.cartItems));
      } else {
        this.cartItems = [];
      }
    } catch (error) {
      console.error('Error cargando carrito:', error);
      this.cartItems = [];
    }

    this.updateCartUI();
  }

  // Actualizar cantidad de un producto
  async updateQuantity(productId, cantidad) {
    const currentUser = window.userManager ? window.userManager.getCurrentUser() : null;

    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    try {
      const response = await fetch(`${this.baseURL}/cart/${currentUser.id}/item/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentUser.token}`
        },
        body: JSON.stringify({ cantidad })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error actualizando cantidad');
      }

      await this.loadCart();
      return data;
    } catch (error) {
      console.error('Error actualizando cantidad:', error);
      throw error;
    }
  }

  // Eliminar producto del carrito
  async removeFromCart(productId) {
    const currentUser = window.userManager ? window.userManager.getCurrentUser() : null;

    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    try {
      const response = await fetch(`${this.baseURL}/cart/${currentUser.id}/item/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error eliminando producto');
      }

      await this.loadCart();
      return data;
    } catch (error) {
      console.error('Error eliminando producto:', error);
      throw error;
    }
  }

  // Obtener items del carrito
  getCartItems() {
    return this.cartItems;
  }

  // Calcular total del carrito
  getTotal() {
    return this.cartItems.reduce((total, item) => {
      return total + (item.precioUnitario * item.cantidad);
    }, 0);
  }

  // Actualizar UI del carrito
  updateCartUI() {
    const cartCount = document.querySelector('#cartCount');
    const cartTotal = document.querySelector('#cartTotal');
    const cartItemsContainer = document.querySelector('#cartItems');

    if (cartCount) {
      cartCount.textContent = this.cartItems.reduce((sum, item) => sum + item.cantidad, 0);
    }

    if (cartTotal) {
      cartTotal.textContent = `$${this.getTotal().toFixed(2)}`;
    }

    if (cartItemsContainer) {
      cartItemsContainer.innerHTML = '';

      if (this.cartItems.length === 0) {
        cartItemsContainer.innerHTML = '<p class="text-muted">Tu carrito está vacío</p>';
      } else {
        this.cartItems.forEach(item => {
          const itemDiv = document.createElement('div');
          itemDiv.className = 'cart-item d-flex justify-content-between align-items-center mb-2';
          itemDiv.innerHTML = `
            <div>
              <strong>${item.nombreProducto || `Producto ${item.productId}`}</strong>
              <br>
              <small>Cantidad: ${item.cantidad} x $${item.precioUnitario || 0}</small>
            </div>
            <div>
              <button class="btn btn-sm btn-outline-danger me-2" onclick="cartManager.removeFromCart(${item.productId})">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          `;
          cartItemsContainer.appendChild(itemDiv);
        });
      }
    }
  }
}

// Instancia global
const cartManager = new CartManager();

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
  // Cargar carrito si hay usuario autenticado
  if (window.userManager && window.userManager.isAuthenticated()) {
    cartManager.loadCart();
  }

  // Configurar botones de "Agregar al carrito" en productos.html
  setupAddToCartButtons();
});

function setupAddToCartButtons() {
  const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');

  addToCartButtons.forEach(button => {
    button.addEventListener('click', async function() {
      const productId = this.dataset.productId;
      const productName = this.dataset.productName || '';
      const productPrice = parseFloat(this.dataset.productPrice) || 0;
      const quantity = parseInt(this.dataset.quantity) || 1;

      try {
        await cartManager.addToCart(productId, quantity, productName, productPrice);
        showAlert('Producto agregado al carrito', 'success');
      } catch (error) {
        showAlert(error.message, 'danger');
      }
    });
  });
}

// Función de utilidad para mostrar alertas (reutilizar de user.js)
function showAlert(message, type = 'info') {
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
  alertDiv.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;
  document.body.insertBefore(alertDiv, document.body.firstChild);

  setTimeout(() => {
    if (alertDiv.parentNode) {
      alertDiv.remove();
    }
  }, 5000);
}