/* ==================== PRODUCTOS DATA ==================== */
const products = [
    {
        id: 1,
        title: "Jarrón Minimalista Kera",
        price: 45.00,
        category: "jarrones",
        image: "assets/vase-minimalist.jpg",
        rating: 4.8,
        description: "Un jarrón de líneas orgánicas esculpido a mano en arcilla beige moteada. Su acabado parcialmente esmaltado al fuego revela la textura natural y rugosa del gres en la base, ideal para flores frescas o secas en un ambiente minimalista.",
        specs: {
            dimensiones: "18cm alto x 12cm diámetro",
            material: "Gres de alta temperatura",
            acabado: "Mate esmerilado arena",
            proceso: "Torneado a mano, quemado a 1250°C"
        }
    },
    {
        id: 2,
        title: "Juego de Pocillos Rústicos",
        price: 28.00,
        category: "tazas",
        image: "assets/rustic-cups.jpg",
        rating: 4.9,
        description: "Juego de dos tazas/pocillos rústicos diseñados para encajar cómodamente en tus manos. Hechos con arcilla rica en hierro para un efecto moteado natural. Esmalte blanco cremoso semi-transparente en el interior y borde marrón tostado.",
        specs: {
            dimensiones: "8cm alto x 9cm diámetro (cada una)",
            capacidad: "320ml aprox.",
            material: "Arcilla con chamota fina",
            proceso: "Modelado al torno, doble cochura"
        }
    },
    {
        id: 3,
        title: "Plato de Postre 'Terrenal'",
        price: 22.00,
        category: "vajilla",
        image: "assets/ceramic-plate.jpg",
        rating: 4.7,
        description: "Plato de postre o acompañamiento con bordes orgánicos e imperfectos. Cuenta con un esmalte reactivo verde oliva con salpicaduras en tonos tierra, haciendo que cada plato sea una pieza de arte única sobre tu mesa.",
        specs: {
            dimensiones: "21cm diámetro",
            material: "Gres local refinado",
            acabado: "Brillo reactivo atóxico",
            proceso: "Plancha manual y pulido al torno"
        }
    },
    {
        id: 4,
        title: "Tetera Nórdica 'Fuego'",
        price: 65.00,
        category: "vajilla",
        image: "assets/modern-teapot.jpg",
        rating: 5.0,
        description: "Una pieza central única. Tetera de diseño contemporáneo escandinavo con asa integrada. Su acabado exterior en esmalte negro carbón mate contrasta bellamente con su interior liso fácil de limpiar. Incluye filtro de cerámica integrado.",
        specs: {
            dimensiones: "14cm alto x 16cm ancho",
            capacidad: "750ml (3-4 tazas)",
            material: "Gres refractario de alta resistencia",
            proceso: "Modelado combinado (torno y ensamble manual)"
        }
    },
    {
        id: 5,
        title: "Cuenco Texturizado 'Mar'",
        price: 38.00,
        category: "jarrones",
        image: "assets/decorative-bowl.jpg",
        rating: 4.6,
        description: "Un cuenco decorativo de generosas dimensiones con una textura externa estriada y rugosa en arcilla oscura. El interior está cubierto con un esmalte azul turquesa craquelado que emula las aguas cristalinas del mar.",
        specs: {
            dimensiones: "12cm alto x 22cm diámetro",
            material: "Arcilla negra texturizada",
            acabado: "Craquelado azul de alta fusión",
            proceso: "Tallado a mano en dureza de cuero"
        }
    }
];

/* ==================== ESTADO DEL CARRITO ==================== */
let cart = JSON.parse(localStorage.getItem("bf_cart")) || [];

/* ==================== SELECTORES DOM ==================== */
const productsGrid = document.getElementById("products-grid");
const cartSidebar = document.getElementById("cart-sidebar");
const cartOverlay = document.getElementById("cart-overlay");
const cartItemsContainer = document.getElementById("cart-items-container");
const cartBadgeCount = document.getElementById("cart-badge-count");
const cartSidebarCount = document.getElementById("cart-sidebar-count");
const cartSubtotal = document.getElementById("cart-subtotal");
const cartTotal = document.getElementById("cart-total");

// Botones y triggers
const cartShopBtn = document.getElementById("cart-shop-btn");
const cartCloseBtn = document.getElementById("cart-close-btn");
const checkoutBtn = document.getElementById("checkout-btn");

// Modales
const productModal = document.getElementById("product-modal");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalBodyContent = document.getElementById("modal-body-content");

const checkoutModal = document.getElementById("checkout-modal");
const checkoutCloseBtn = document.getElementById("checkout-close-btn");
const checkoutForm = document.getElementById("checkout-form-data");
const checkoutStepForm = document.getElementById("checkout-step-form");
const checkoutStepSuccess = document.getElementById("checkout-step-success");
const successTotalVal = document.getElementById("success-total-val");
const successDoneBtn = document.getElementById("success-done-btn");

const toastContainer = document.getElementById("toast-container");

/* ==================== INICIALIZACIÓN ==================== */
document.addEventListener("DOMContentLoaded", () => {
    renderProducts("all");
    updateCartUI();
    setupEventListeners();
    setupNavigation();
});

/* ==================== EVENT LISTENERS GENERALES ==================== */
function setupEventListeners() {
    // Filtros de categoría
    const filterBtns = document.querySelectorAll(".filter-btn");
    filterBtns.forEach(btn => {
        btn.addEventListener("click", (e) => {
            filterBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            const filterVal = btn.getAttribute("data-filter");
            renderProducts(filterVal);
        });
    });

    // Abrir / Cerrar Carrito
    cartShopBtn.addEventListener("click", openCart);
    cartCloseBtn.addEventListener("click", closeCart);
    cartOverlay.addEventListener("click", closeCart);

    // Cerrar Modal Producto
    modalCloseBtn.addEventListener("click", closeProductModal);
    productModal.addEventListener("click", (e) => {
        if (e.target === productModal) closeProductModal();
    });

    // Abrir Checkout Modal
    checkoutBtn.addEventListener("click", () => {
        if (cart.length === 0) {
            showToast("Tu carrito está vacío.");
            return;
        }
        closeCart();
        openCheckoutModal();
    });

    // Cerrar Checkout Modal
    checkoutCloseBtn.addEventListener("click", closeCheckoutModal);
    checkoutModal.addEventListener("click", (e) => {
        if (e.target === checkoutModal) closeCheckoutModal();
    });

    // Cambio de método de pago
    const paymentRadios = document.querySelectorAll('input[name="payment-method"]');
    const cardFields = document.getElementById("card-fields");
    paymentRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
            if (e.target.value === "card") {
                cardFields.classList.remove("hidden");
                // Habilitar inputs requeridos
                cardFields.querySelectorAll("input").forEach(inp => inp.required = true);
            } else {
                cardFields.classList.add("hidden");
                // Deshabilitar inputs requeridos
                cardFields.querySelectorAll("input").forEach(inp => inp.required = false);
            }
        });
    });

    // Envío del Checkout
    checkoutForm.addEventListener("submit", handleCheckoutSubmit);

    // Botón éxito finalizado
    successDoneBtn.addEventListener("click", () => {
        closeCheckoutModal();
        // Resetear vista del modal de checkout para el futuro
        setTimeout(() => {
            checkoutStepForm.classList.remove("hidden");
            checkoutStepSuccess.classList.add("hidden");
            checkoutForm.reset();
        }, 400);
    });

    // Formulario de Contacto
    const contactForm = document.getElementById("contact-form");
    if (contactForm) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();
            showToast("¡Mensaje enviado! Te responderemos muy pronto.");
            contactForm.reset();
        });
    }

    // Boletín de correo
    const subscribeForm = document.getElementById("subscribe-form");
    if (subscribeForm) {
        subscribeForm.addEventListener("submit", (e) => {
            e.preventDefault();
            showToast("¡Gracias por suscribirte a nuestro boletín!");
            subscribeForm.reset();
        });
    }
}

/* ==================== MENÚ DE NAVEGACIÓN Y SCROLL ==================== */
function setupNavigation() {
    const navToggle = document.getElementById("nav-toggle");
    const navMenu = document.getElementById("nav-menu");
    const navClose = document.getElementById("nav-close");
    const navLinks = document.querySelectorAll(".nav-link");
    const header = document.getElementById("header");

    // Mostrar menú en móvil
    if (navToggle) {
        navToggle.addEventListener("click", () => {
            navMenu.classList.add("show-menu");
        });
    }

    // Ocultar menú en móvil
    if (navClose) {
        navClose.addEventListener("click", () => {
            navMenu.classList.remove("show-menu");
        });
    }

    // Ocultar menú al hacer clic en enlaces
    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("show-menu");
        });
    });

    // Efecto de sombreado y borde al header con scroll
    window.addEventListener("scroll", () => {
        if (window.scrollY >= 50) {
            header.classList.add("header-active");
        } else {
            header.classList.remove("header-active");
        }
    });

    // Enlace activo al hacer scroll
    const sections = document.querySelectorAll("section[id]");
    window.addEventListener("scroll", () => {
        const scrollY = window.scrollY;
        
        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 120;
            const sectionId = current.getAttribute("id");
            const navLink = document.querySelector(`.nav-menu a[href*=${sectionId}]`);

            if (navLink) {
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    navLinks.forEach(link => link.classList.remove("active"));
                    navLink.classList.add("active");
                }
            }
        });
    });
}

/* ==================== MOSTRAR / RENDERIZAR PRODUCTOS ==================== */
function renderProducts(categoryFilter = "all") {
    productsGrid.innerHTML = "";
    
    const filteredProducts = categoryFilter === "all" 
        ? products 
        : products.filter(p => p.category === categoryFilter);

    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = `<p class="no-products">No se encontraron productos en esta categoría.</p>`;
        return;
    }

    filteredProducts.forEach(product => {
        const productCard = document.createElement("article");
        productCard.classList.add("product-card");
        
        // Estrellas de rating
        let starsHTML = "";
        const fullStars = Math.floor(product.rating);
        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                starsHTML += `<i class="bx bxs-star rating-star"></i>`;
            } else if (i === fullStars && product.rating % 1 !== 0) {
                starsHTML += `<i class="bx bxs-star-half rating-star"></i>`;
            } else {
                starsHTML += `<i class="bx bx-star rating-star"></i>`;
            }
        }

        productCard.innerHTML = `
            <div class="product-img-wrapper" onclick="openProductModal(${product.id})">
                <span class="product-tag">${product.category === 'jarrones' ? 'Jarrón' : product.category === 'tazas' ? 'Taza' : 'Vajilla'}</span>
                <img src="${product.image}" alt="${product.title}" class="product-img" loading="lazy">
                <div class="product-actions" onclick="event.stopPropagation()">
                    <button class="btn-card-add" onclick="addProductToCart(${product.id})">
                        <i class="bx bx-plus"></i> Añadir al Carrito
                    </button>
                </div>
            </div>
            <div class="product-info">
                <div class="product-rating">
                    ${starsHTML}
                    <span class="rating-val">${product.rating}</span>
                </div>
                <h3 class="product-title" onclick="openProductModal(${product.id})">${product.title}</h3>
                <span class="product-price">$${product.price.toFixed(2)}</span>
            </div>
        `;
        
        productsGrid.appendChild(productCard);
    });
}

/* ==================== CONTROL DEL CARRITO (LÓGICA) ==================== */
function addProductToCart(id, quantity = 1) {
    const existingItem = cart.find(item => item.id === id);
    const product = products.find(p => p.id === id);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: quantity
        });
    }

    saveCart();
    updateCartUI();
    showToast(`¡Añadido: ${product.title}!`);
    
    // Animación de rebote (bump) al contador del carrito
    cartBadgeCount.classList.add("bump");
    setTimeout(() => {
        cartBadgeCount.classList.remove("bump");
    }, 300);
}

function updateQty(id, newQty) {
    if (newQty <= 0) {
        removeProductFromCart(id);
        return;
    }
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity = newQty;
        saveCart();
        updateCartUI();
    }
}

function removeProductFromCart(id) {
    const item = cart.find(i => i.id === id);
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartUI();
    if (item) {
        showToast(`Eliminado: ${item.title}`);
    }
}

function saveCart() {
    localStorage.setItem("bf_cart", JSON.stringify(cart));
}

function updateCartUI() {
    // Calcular cantidad total de productos
    const totalCount = cart.reduce((total, item) => total + item.quantity, 0);
    cartBadgeCount.textContent = totalCount;
    cartSidebarCount.textContent = totalCount;

    // Calcular Subtotal
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    cartTotal.textContent = `$${subtotal.toFixed(2)}`;

    // Renderizar items
    cartItemsContainer.innerHTML = "";
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="cart-empty">
                <i class="bx bx-shopping-bag cart-empty-icon"></i>
                <p class="cart-empty-text">Aún no tienes piezas seleccionadas en tu carrito.</p>
                <a href="#tienda" class="btn btn-outline" onclick="closeCart()">Volver a la tienda</a>
            </div>
        `;
        return;
    }

    cart.forEach(item => {
        const cartItem = document.createElement("div");
        cartItem.classList.add("cart-item");
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.title}" class="cart-item-img">
            <div class="cart-item-details">
                <div>
                    <h4 class="cart-item-name">${item.title}</h4>
                    <span class="cart-item-price">$${item.price.toFixed(2)}</span>
                </div>
                <div class="cart-item-bottom">
                    <div class="cart-quantity-control">
                        <button class="cart-qty-btn" onclick="updateQty(${item.id}, ${item.quantity - 1})"><i class="bx bx-minus"></i></button>
                        <span class="cart-qty-val">${item.quantity}</span>
                        <button class="cart-qty-btn" onclick="updateQty(${item.id}, ${item.quantity + 1})"><i class="bx bx-plus"></i></button>
                    </div>
                    <button class="cart-item-delete" onclick="removeProductFromCart(${item.id})">
                        <i class="bx bx-trash"></i>
                    </button>
                </div>
            </div>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
}

function openCart() {
    cartSidebar.classList.add("open");
    cartOverlay.classList.add("open");
    document.body.style.overflow = "hidden"; // Detener scroll en body
}

function closeCart() {
    cartSidebar.classList.remove("open");
    cartOverlay.classList.remove("open");
    document.body.style.overflow = "initial";
}

/* ==================== DETALLE DE PRODUCTO (MODAL) ==================== */
function openProductModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    // Estrellas de rating
    let starsHTML = "";
    const fullStars = Math.floor(product.rating);
    for (let i = 0; i < 5; i++) {
        if (i < fullStars) {
            starsHTML += `<i class="bx bxs-star rating-star"></i>`;
        } else if (i === fullStars && product.rating % 1 !== 0) {
            starsHTML += `<i class="bx bxs-star-half rating-star"></i>`;
        } else {
            starsHTML += `<i class="bx bx-star rating-star"></i>`;
        }
    }

    modalBodyContent.innerHTML = `
        <div class="modal-img-container">
            <img src="${product.image}" alt="${product.title}">
        </div>
        <div class="modal-info">
            <span class="modal-product-tag">${product.category === 'jarrones' ? 'Jarrón' : product.category === 'tazas' ? 'Taza' : 'Vajilla'}</span>
            <h2 class="modal-title">${product.title}</h2>
            <div class="product-rating" style="margin-bottom: 1rem;">
                ${starsHTML}
                <span class="rating-val">${product.rating} (Valoración del artesano)</span>
            </div>
            <span class="modal-price">$${product.price.toFixed(2)}</span>
            <p class="modal-desc">${product.description}</p>
            
            <h3 class="modal-spec-title">Detalles de la Pieza</h3>
            <div class="modal-specs">
                <div class="spec-item">
                    <span class="spec-label">Dimensiones</span>
                    <span class="spec-val">${product.specs.dimensiones}</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Material</span>
                    <span class="spec-val">${product.specs.material}</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Acabado</span>
                    <span class="spec-val">${product.specs.acabado || "Esmaltado natural"}</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Método</span>
                    <span class="spec-val">${product.specs.proceso}</span>
                </div>
            </div>

            <div class="modal-actions">
                <div class="modal-qty-selector">
                    <button class="modal-qty-btn" id="modal-qty-dec"><i class="bx bx-minus"></i></button>
                    <span class="modal-qty-val" id="modal-qty-val">1</span>
                    <button class="modal-qty-btn" id="modal-qty-inc"><i class="bx bx-plus"></i></button>
                </div>
                <button class="btn btn-primary btn-block" id="modal-add-btn">
                    Añadir al Carrito
                </button>
            </div>
        </div>
    `;

    // Lógica interna de controles del modal
    let modalQuantity = 1;
    const qtyValEl = document.getElementById("modal-qty-val");
    const decBtn = document.getElementById("modal-qty-dec");
    const incBtn = document.getElementById("modal-qty-inc");
    const addBtn = document.getElementById("modal-add-btn");

    decBtn.addEventListener("click", () => {
        if (modalQuantity > 1) {
            modalQuantity--;
            qtyValEl.textContent = modalQuantity;
        }
    });

    incBtn.addEventListener("click", () => {
        modalQuantity++;
        qtyValEl.textContent = modalQuantity;
    });

    addBtn.addEventListener("click", () => {
        addProductToCart(product.id, modalQuantity);
        closeProductModal();
    });

    productModal.classList.add("open");
    document.body.style.overflow = "hidden";
}

function closeProductModal() {
    productModal.classList.remove("open");
    // Solo restaurar scroll si el carrito lateral no está abierto
    if (!cartSidebar.classList.contains("open")) {
        document.body.style.overflow = "initial";
    }
}

/* ==================== MÉTODOS DE CHECKOUT MODAL ==================== */
function openCheckoutModal() {
    // Poner el subtotal en el botón de pagar
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const payBtn = checkoutModal.querySelector(".btn-pay-now");
    payBtn.textContent = `Pagar e Iniciar Pedido ($${subtotal.toFixed(2)})`;
    
    checkoutModal.classList.add("open");
    document.body.style.overflow = "hidden";
}

function closeCheckoutModal() {
    checkoutModal.classList.remove("open");
    document.body.style.overflow = "initial";
}

function handleCheckoutSubmit(e) {
    e.preventDefault();
    const payBtn = checkoutModal.querySelector(".btn-pay-now");
    const originalText = payBtn.textContent;
    
    // Efecto visual de carga
    payBtn.innerHTML = `<i class="bx bx-loader-alt bx-spin"></i> Procesando Pago...`;
    payBtn.disabled = true;

    // Simular retraso de pasarela de pago (2 segundos)
    setTimeout(() => {
        payBtn.disabled = false;
        payBtn.textContent = originalText;

        // Calcular el total final para la vista de éxito
        const finalTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        successTotalVal.textContent = `$${finalTotal.toFixed(2)}`;

        // Vaciar carrito
        cart = [];
        saveCart();
        updateCartUI();

        // Mostrar éxito
        checkoutStepForm.classList.add("hidden");
        checkoutStepSuccess.classList.remove("hidden");
        
        showToast("¡Compra simulada con éxito!", 4000);
    }, 2000);
}

/* ==================== NOTIFICACIONES TOAST (UI) ==================== */
function showToast(message, duration = 3000) {
    const toast = document.createElement("div");
    toast.classList.add("toast");
    
    toast.innerHTML = `
        <i class="bx bx-check-circle toast-icon"></i>
        <span class="toast-message">${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Configurar tiempo de autodestrucción
    setTimeout(() => {
        toast.style.animation = "fadeOut 0.3s ease forwards";
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, duration - 300);
}
