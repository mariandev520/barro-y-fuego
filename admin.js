/* ==================== DATA PREDETERMINADA DEL SITIO ==================== */
const defaultSiteData = {
    texts: {
        heroSubtitle: "Modelado a Mano & Horneado Lento",
        heroTitle: "Belleza imperfecta, <br>hecha para durar.",
        heroDescription: "Colecciones exclusivas de cerámica utilitaria y decorativa que celebran el carácter único de la arcilla y el toque humano.",
        aboutSubtitle: "El Arte del Barro",
        aboutTitle: "Moldeando el silencio y la tierra",
        aboutDesc1: "Barro & Fuego nació del deseo de desacelerar nuestro ritmo de vida. En nuestro taller, la prisa no tiene cabida. Cada taza, plato o jarrón se crea mediante técnicas ancestrales de torno y modelado manual.",
        aboutDesc2: "Creemos en el concepto japonés del <em>Wabi-Sabi</em>: encontrar belleza en la imperfección, la asimetría y el paso del tiempo. Por eso, no hay dos piezas exactamente iguales en nuestro catálogo.",
        aboutDetailNum1: "1250°C",
        aboutDetailText1: "Horneado de alta temperatura para mayor resistencia.",
        aboutDetailNum2: "30+",
        aboutDetailText2: "Horas de trabajo artesanal invertidas en cada pieza.",
        contactDescription: "¿Buscas una vajilla completa personalizada para tu restaurante o un regalo especial? Escríbenos y cocreemos algo juntos.",
        contactEmail: "hola@barroyfuego.com",
        contactAddress: "Calle de la Arcilla 104, Barrio de los Artesanos",
        contactHours: "Lun - Vie: 10:00 - 18:00"
    },
    products: [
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
    ]
};

// Inicializar almacenamiento local si no existe
if (!localStorage.getItem("bf_site_data")) {
    localStorage.setItem("bf_site_data", JSON.stringify(defaultSiteData));
}

// Cargar base de datos local
let siteData = JSON.parse(localStorage.getItem("bf_site_data"));

/* ==================== SELECTORES DOM ==================== */
const menuLinks = document.querySelectorAll(".admin-menu-link");
const tabContents = document.querySelectorAll(".admin-tab-content");

// Formulario de textos
const formSiteTexts = document.getElementById("form-site-texts");

// Tabla y grid
const productsTableBody = document.getElementById("admin-products-table-body");

// Modal de Producto
const productModal = document.getElementById("admin-product-modal");
const modalCloseBtn = document.getElementById("admin-modal-close-btn");
const productForm = document.getElementById("admin-product-form");
const modalTitle = document.getElementById("admin-modal-title");

// Inputs de archivos
const importFileInput = document.getElementById("import-file-input");
const toastContainer = document.getElementById("admin-toast-container");

/* ==================== INICIALIZACIÓN ==================== */
document.addEventListener("DOMContentLoaded", () => {
    setupTabNavigation();
    loadSiteTextsForm();
    renderProductsTable();
    updateDashboardStats();
    setupProductFormListener();
    setupBackupRestoreListeners();
});

/* ==================== NAVEGACIÓN POR PESTAÑAS (TABS) ==================== */
function setupTabNavigation() {
    menuLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            const targetTab = link.getAttribute("data-tab");
            
            // Si tiene data-tab, evitar navegación y cambiar pestaña
            if (targetTab) {
                e.preventDefault();
                switchTab(targetTab);
            }
        });
    });
}

function switchTab(tabId) {
    // Activar link en sidebar
    menuLinks.forEach(link => {
        if (link.getAttribute("data-tab") === tabId) {
            link.classList.add("active");
        } else if (link.getAttribute("data-tab")) {
            link.classList.remove("active");
        }
    });

    // Activar panel de contenido
    tabContents.forEach(content => {
        content.classList.remove("active");
    });
    
    const activeTabEl = document.getElementById(`tab-${tabId}`);
    if (activeTabEl) {
        activeTabEl.classList.add("active");
    }
}

/* ==================== ESTADÍSTICAS DEL DASHBOARD ==================== */
function updateDashboardStats() {
    const totalProducts = siteData.products.length;
    
    // Obtener categorías únicas
    const categories = new Set(siteData.products.map(p => p.category));
    const totalCategories = categories.size;

    // Ventas simuladas (leídas de localStorage de la página de e-commerce)
    const simulatedSales = localStorage.getItem("bf_simulated_sales_count") || 0;

    document.getElementById("stats-total-products").textContent = totalProducts;
    document.getElementById("stats-total-categories").textContent = totalCategories;
    document.getElementById("stats-simulated-sales").textContent = simulatedSales;
}

/* ==================== GESTIÓN DE TEXTOS (FORMULARIO) ==================== */
function loadSiteTextsForm() {
    const t = siteData.texts;
    
    // Hero
    document.getElementById("input-hero-subtitle").value = t.heroSubtitle;
    document.getElementById("input-hero-title").value = t.heroTitle.replace(/<br>/g, "\n");
    document.getElementById("input-hero-desc").value = t.heroDescription;

    // Nosotros
    document.getElementById("input-about-subtitle").value = t.aboutSubtitle;
    document.getElementById("input-about-title").value = t.aboutTitle;
    document.getElementById("input-about-desc-1").value = t.aboutDesc1;
    document.getElementById("input-about-desc-2").value = t.aboutDesc2;
    document.getElementById("input-about-detail-num-1").value = t.aboutDetailNum1;
    document.getElementById("input-about-detail-text-1").value = t.aboutDetailText1;
    document.getElementById("input-about-detail-num-2").value = t.aboutDetailNum2;
    document.getElementById("input-about-detail-text-2").value = t.aboutDetailText2;

    // Contacto
    document.getElementById("input-contact-desc").value = t.contactDescription;
    document.getElementById("input-contact-email").value = t.contactEmail;
    document.getElementById("input-contact-hours").value = t.contactHours;
    document.getElementById("input-contact-address").value = t.contactAddress;
}

formSiteTexts.addEventListener("submit", (e) => {
    e.preventDefault();

    // Actualizar objeto en memoria
    siteData.texts.heroSubtitle = document.getElementById("input-hero-subtitle").value;
    siteData.texts.heroTitle = document.getElementById("input-hero-title").value.replace(/\n/g, "<br>");
    siteData.texts.heroDescription = document.getElementById("input-hero-desc").value;

    siteData.texts.aboutSubtitle = document.getElementById("input-about-subtitle").value;
    siteData.texts.aboutTitle = document.getElementById("input-about-title").value;
    siteData.texts.aboutDesc1 = document.getElementById("input-about-desc-1").value;
    siteData.texts.aboutDesc2 = document.getElementById("input-about-desc-2").value;
    siteData.texts.aboutDetailNum1 = document.getElementById("input-about-detail-num-1").value;
    siteData.texts.aboutDetailText1 = document.getElementById("input-about-detail-text-1").value;
    siteData.texts.aboutDetailNum2 = document.getElementById("input-about-detail-num-2").value;
    siteData.texts.aboutDetailText2 = document.getElementById("input-about-detail-text-2").value;

    siteData.texts.contactDescription = document.getElementById("input-contact-desc").value;
    siteData.texts.contactEmail = document.getElementById("input-contact-email").value;
    siteData.texts.contactHours = document.getElementById("input-contact-hours").value;
    siteData.texts.contactAddress = document.getElementById("input-contact-address").value;

    // Guardar en localStorage
    saveSiteData();
    showToast("¡Los textos del sitio se actualizaron correctamente!");
});

/* ==================== GESTIÓN DE PRODUCTOS (TABLA) ==================== */
function renderProductsTable() {
    productsTableBody.innerHTML = "";
    
    if (siteData.products.length === 0) {
        productsTableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-color-light);">No hay productos registrados en la tienda.</td></tr>`;
        return;
    }

    siteData.products.forEach(p => {
        const tr = document.createElement("tr");
        
        tr.innerHTML = `
            <td><img src="${p.image}" alt="${p.title}" class="table-product-img"></td>
            <td><span class="table-product-title">${p.title}</span></td>
            <td><span class="table-product-cat">${p.category}</span></td>
            <td><span class="table-product-price">$${p.price.toFixed(2)}</span></td>
            <td><i class="bx bxs-star rating-star"></i> ${p.rating}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-table-action btn-edit" onclick="openEditProductModal(${p.id})" title="Editar"><i class="bx bx-edit"></i></button>
                    <button class="btn-table-action btn-delete" onclick="deleteProduct(${p.id})" title="Eliminar"><i class="bx bx-trash"></i></button>
                </div>
            </td>
        `;
        productsTableBody.appendChild(tr);
    });
}

function deleteProduct(id) {
    const product = siteData.products.find(p => p.id === id);
    if (!product) return;

    if (confirm(`¿Estás seguro de que deseas eliminar el producto "${product.title}" del catálogo?`)) {
        siteData.products = siteData.products.filter(p => p.id !== id);
        saveSiteData();
        renderProductsTable();
        updateDashboardStats();
        showToast(`Producto "${product.title}" eliminado.`);
    }
}

/* ==================== FORMULARIO PRODUCTO (CREAR / EDITAR) ==================== */
function openAddProductModal() {
    productForm.reset();
    document.getElementById("form-product-id").value = "";
    modalTitle.textContent = "Agregar Nuevo Producto Cerámico";
    document.getElementById("admin-form-submit-btn").textContent = "Guardar Producto";
    
    // Configurar campos por defecto
    document.getElementById("form-product-image").value = "assets/";
    
    productModal.classList.add("open");
    document.body.style.overflow = "hidden";
}

function openEditProductModal(id) {
    const p = siteData.products.find(prod => prod.id === id);
    if (!p) return;

    document.getElementById("form-product-id").value = p.id;
    document.getElementById("form-product-title").value = p.title;
    document.getElementById("form-product-category").value = p.category;
    document.getElementById("form-product-price").value = p.price;
    document.getElementById("form-product-image").value = p.image;
    document.getElementById("form-product-desc").value = p.description;
    
    // Specs
    document.getElementById("form-spec-dims").value = p.specs.dimensiones;
    document.getElementById("form-spec-mat").value = p.specs.material;
    document.getElementById("form-spec-finish").value = p.specs.acabado || "";
    document.getElementById("form-spec-method").value = p.specs.proceso;
    document.getElementById("form-product-rating").value = p.rating;

    modalTitle.textContent = "Editar Producto Cerámico";
    document.getElementById("admin-form-submit-btn").textContent = "Guardar Cambios";

    productModal.classList.add("open");
    document.body.style.overflow = "hidden";
}

function closeProductModal() {
    productModal.classList.remove("open");
    document.body.style.overflow = "initial";
}

modalCloseBtn.addEventListener("click", closeProductModal);
productModal.addEventListener("click", (e) => {
    if (e.target === productModal) closeProductModal();
});

function setupProductFormListener() {
    productForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const idVal = document.getElementById("form-product-id").value;
        const title = document.getElementById("form-product-title").value;
        const category = document.getElementById("form-product-category").value;
        const price = parseFloat(document.getElementById("form-product-price").value);
        const image = document.getElementById("form-product-image").value;
        const description = document.getElementById("form-product-desc").value;
        const rating = parseFloat(document.getElementById("form-product-rating").value);
        
        // Specs
        const dimensiones = document.getElementById("form-spec-dims").value;
        const material = document.getElementById("form-spec-mat").value;
        const acabado = document.getElementById("form-spec-finish").value;
        const proceso = document.getElementById("form-spec-method").value;

        const productObj = {
            id: idVal ? parseInt(idVal) : generateNewProductId(),
            title: title,
            price: price,
            category: category,
            image: image,
            rating: rating,
            description: description,
            specs: {
                dimensiones: dimensiones,
                material: material,
                acabado: acabado,
                proceso: proceso
            }
        };

        if (idVal) {
            // Modo Edición
            const index = siteData.products.findIndex(p => p.id === parseInt(idVal));
            if (index !== -1) {
                siteData.products[index] = productObj;
                showToast(`¡Producto "${title}" modificado con éxito!`);
            }
        } else {
            // Modo Creación
            siteData.products.push(productObj);
            showToast(`¡Producto "${title}" agregado al catálogo!`);
        }

        saveSiteData();
        renderProductsTable();
        updateDashboardStats();
        closeProductModal();
    });
}

function generateNewProductId() {
    if (siteData.products.length === 0) return 1;
    const ids = siteData.products.map(p => p.id);
    return Math.max(...ids) + 1;
}

/* ==================== EXPORTAR / IMPORTAR / RESTABLECER ==================== */
function setupBackupRestoreListeners() {
    // Escuchar el input de subir archivos
    importFileInput.addEventListener("change", handleImportBackup);
}

function exportBackup() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(siteData, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "barro_y_fuego_base_datos.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("Base de datos exportada correctamente.");
}

function handleImportBackup(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(evt) {
        try {
            const importedData = JSON.parse(evt.target.result);
            
            // Validación básica de estructura
            if (importedData.texts && importedData.products && Array.isArray(importedData.products)) {
                siteData = importedData;
                saveSiteData();
                
                showToast("¡Base de datos importada con éxito! Recargando...", 3000);
                setTimeout(() => {
                    window.location.reload();
                }, 1500);
            } else {
                alert("El archivo JSON no tiene una estructura de Barro & Fuego válida.");
            }
        } catch (err) {
            alert("Error al leer el archivo. Asegúrate de subir un archivo JSON de configuración válido.");
            console.error(err);
        }
    };
    reader.readAsText(file);
}

function resetToDefaultData() {
    if (confirm("¿Estás absolutamente seguro de que deseas restablecer los textos y productos a su estado de fábrica? Perderás cualquier cambio no exportado.")) {
        localStorage.setItem("bf_site_data", JSON.stringify(defaultSiteData));
        showToast("Restableciendo valores de fábrica...", 3000);
        setTimeout(() => {
            window.location.reload();
        }, 1500);
    }
}

/* ==================== NÚCLEO GUARDAR & ALERTAS ==================== */
function saveSiteData() {
    localStorage.setItem("bf_site_data", JSON.stringify(siteData));
}

function showToast(message, duration = 3000) {
    const toast = document.createElement("div");
    toast.classList.add("toast");
    
    toast.innerHTML = `
        <i class="bx bx-check-circle toast-icon"></i>
        <span class="toast-message">${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Animación de salida y autodestrucción
    setTimeout(() => {
        toast.style.animation = "fadeOut 0.3s ease forwards";
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, duration - 300);
}
