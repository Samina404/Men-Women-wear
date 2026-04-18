$(document).ready(function() {
    let allProducts = [];
    const currentPage = $('body').data('page');

    function loadProducts() {
        $.getJSON('assets/json/products.json', function(data) {
            allProducts = data;
            
            if (currentPage === 'womens' || currentPage === 'mens') {
                const gender = currentPage === 'womens' ? 'women' : 'men';
                const limit = gender === 'women' ? 8 : null;
                renderSection(gender, `#${currentPage}-product-container`, 'all', limit);
            } else if (currentPage === 'product-detail') {
                loadProductDetails();
                loadRelatedProducts();
            } else {
                renderSection('women', '#womens-product-container', 'all', 4);
                renderSection('men', '#mens-product-container', 'all', 4);
            }
        }).fail(function() {
            $('.row[id$="-product-container"]').html('<div class="col-12 text-center text-danger">Error loading products.</div>');
        });
    }


    function renderSection(gender, containerId, subFilter, limit = null) {
        const container = $(containerId);
        container.empty();

        let filtered = allProducts.filter(p => p.category === gender);
        
        if (subFilter !== 'all') {
            filtered = filtered.filter(p => p.sub_category.toLowerCase() === subFilter.toLowerCase());
        }

        if (limit) {
            filtered = filtered.slice(0, limit);
        }

        if (filtered.length === 0) {
            container.html('<div class="col-12 text-center py-5"><h4 class="text-muted">No products found.</h4></div>');
            return;
        }

        filtered.forEach(product => {
            const productHTML = `
                <div class="col-lg-3 col-md-4 col-6 mb-4" data-aos="fade-up">
                    <div class="product-card-v2">
                        <div class="product-image-wrapper">
                            <a href="product-detail.html?id=${product.id}">
                                <img src="${product.image}" alt="${product.name}" onerror="this.src='https://placehold.co/400x600?text=Chikankari'">
                            </a>
                            ${product.sub_category ? `<span class="badge-float">${product.sub_category}</span>` : ''}
                            ${product.save ? `<span class="save-badge">${product.save}</span>` : ''}
                            <a href="product-detail.html?id=${product.id}" class="buy-btn-overlay">VIEW</a>
                        </div>
                        <div class="product-details">
                            <a href="product-detail.html?id=${product.id}" class="text-decoration-none">
                                <h4 class="product-name" title="${product.name}">${product.name}</h4>
                            </a>
                            <div class="product-price-v2">
                                LKR ${product.price.toLocaleString()}
                                <span class="mrp">LKR ${product.mrp.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            container.append(productHTML);
        });
    }

    // 3. Product Details Loading
    function loadProductDetails() {
        const urlParams = new URLSearchParams(window.location.search);
        const productId = parseInt(urlParams.get('id'));
        
        const product = allProducts.find(p => p.id === productId);
        
        if (!product) {
            $('#product-detail-main').html('<div class="container py-5 text-center"><h1>Product Not Found</h1><a href="index.html" class="btn btn-terracotta mt-3">Back to Home</a></div>');
            return;
        }

        // Fill detail page
        $('#detail-image').attr('src', product.image).attr('alt', product.name);
        $('#detail-name').text(product.name);
        $('#breadcrumb-name').text(product.name);
        $('#breadcrumb-category').html(`<a href="${product.category}s.html" class="text-capitalize">${product.category}s Wear</a>`);
        $('#detail-price').text(product.price.toLocaleString());
        $('#detail-mrp').text(product.mrp.toLocaleString());
        $('#detail-save').text(product.save);
        $('#detail-desc').text(product.description || "Indulge in the timeless artistry of Handcrafted Chikankari. Every stitch tells a story of heritage and meticulously detailed hand-embroidery. This premium piece is crafted with high-quality fabrics, ensuring both comfort and elegance for any special occasion.");
        
        // Render Sizes
        const sizeContainer = $('#detail-sizes');
        sizeContainer.empty();
        product.sizes.forEach((size, index) => {
            sizeContainer.append(`<button class="btn btn-outline-dark size-btn ${index === 0 ? 'active' : ''}">${size}</button>`);
        });

        // Render Colors
        const colorContainer = $('#detail-colors');
        colorContainer.empty();
        product.colors.forEach((color, index) => {
            colorContainer.append(`<div class="color-swatch ${index === 0 ? 'active' : ''}" style="background-color: ${color};"></div>`);
        });

        $('#product-detail-loader').fadeOut(300, function() {
            $('#product-detail-content').removeClass('d-none').hide().fadeIn(500);
        });
    }

    // Swatch Selection
    $(document).on('click', '.size-btn', function() {
        $('.size-btn').removeClass('active');
        $(this).addClass('active');
    });

    $(document).on('click', '.color-swatch', function() {
        $('.color-swatch').removeClass('active');
        $(this).addClass('active');
    });

    // Related Products Loading
    function loadRelatedProducts() {
        const urlParams = new URLSearchParams(window.location.search);
        const productId = parseInt(urlParams.get('id'));
        const product = allProducts.find(p => p.id === productId);

        if (product) {
            const related = allProducts.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
            renderGrid(related, '#related-products-container');
        }
    }

    // 4. Search Functionality
    $('#section-search').on('keyup', function(e) {
        if ($('#search-results-section').length === 0) return;

        const query = $(this).val().toLowerCase();
        if (query.length > 2) {
            $('#search-results-section').fadeIn();
            $('#search-query-text').text(`Showing results for "${query}"`);
            
            const filtered = allProducts.filter(p => 
                p.name.toLowerCase().includes(query) || 
                p.category.toLowerCase().includes(query)
            );
            
            renderGrid(filtered, '#search-results-container');
            
            // Scroll to search results
            $('html, body').animate({
                scrollTop: $('#search-results-section').offset().top - 100
            }, 500);
        } else if (query.length === 0) {
            $('#search-results-section').fadeOut();
        }
    });

    $('#close-search').on('click', function() {
        if ($('#search-results-section').length === 0) return;
        $('#search-results-section').fadeOut();
        $('#section-search').val('');
    });

    function renderGrid(products, containerId) {
        const container = $(containerId);
        container.empty();
        
        if (products.length === 0) {
            container.html('<div class="col-12 text-center py-5"><h4>No products found.</h4></div>');
            return;
        }

        products.forEach(product => {
            const productHTML = `
                <div class="col-lg-3 col-md-4 col-6 mb-4">
                    <div class="product-card-v2">
                        <div class="product-image-wrapper">
                            <a href="product-detail.html?id=${product.id}">
                                <img src="${product.image}" alt="${product.name}">
                            </a>
                            <span class="badge-float">${product.sub_category || ''}</span>
                            <a href="product-detail.html?id=${product.id}" class="buy-btn-overlay">VIEW</a>
                        </div>
                        <div class="product-details">
                            <h4 class="product-name">${product.name}</h4>
                            <div class="product-price-v2">LKR ${product.price.toLocaleString()}</div>
                        </div>
                    </div>
                </div>
            `;
            container.append(productHTML);
        });
    }

    // Tab Filtering (Listing pages)
    $('.filter-link').on('click', function(e) {
        e.preventDefault();
        const section = $(this).closest('section');
        const containerId = section.find('.row[id$="-product-container"]').attr('id');
        const gender = containerId.startsWith('womens') ? 'women' : 'men';
        const filter = $(this).data('filter');

        section.find('.filter-link').removeClass('active');
        $(this).addClass('active');

        const limit = currentPage === 'womens' ? 8 : (currentPage === 'mens' ? null : 4);
        renderSection(gender, `#${containerId}`, filter, limit);
    });

    // 5. Form Validation (Newsletter)
    $('.subscribe-group').on('submit', function(e) {
        e.preventDefault();
        const input = $(this).find('input');
        const btn = $(this).find('button');
        
        if (input.val()) {
            btn.text('Subscribed!');
            input.val('').prop('disabled', true);
            setTimeout(() => {
                btn.text('Subscribe');
                input.prop('disabled', false);
            }, 2000);
        }
    });

    // Smooth Scroll
    $('a[href^="#"]').on('click', function(e) {
        e.preventDefault();
        const target = $(this.hash);
        if (target.length) {
            $('html, body').animate({
                scrollTop: target.offset().top - 100
            }, 800);
        }
    });

    // 6. Product Detail Interactions
    $(document).on('click', '.qty-btn', function() {
        const input = $('.qty-input-v2');
        let val = parseInt(input.val());
        if ($(this).hasClass('plus')) {
            input.val(val + 1);
        } else if (val > 1) {
            input.val(val - 1);
        }
    });

    $(document).on('click', '.wishlist-btn-v2', function() {
        const icon = $(this).find('i');
        icon.toggleClass('fa-regular fa-solid');
        $(this).toggleClass('active');
    });

    // 7. Cart System
    let cart = JSON.parse(localStorage.getItem('textile_cart')) || [];

    function saveCart() {
        localStorage.setItem('textile_cart', JSON.stringify(cart));
        updateCartCount();
    }

    function updateCartCount() {
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        if ($('.cart-count').length) {
            $('.cart-count').text(totalItems);
        }
    }

    $(document).on('click', '.btn-atc', function() {
        addToCart(this, false);
    });

    $(document).on('click', '.btn-buy-now', function() {
        addToCart(this, true);
    });

    function addToCart(btn, redirect) {
        if (currentPage === 'product-detail') {
            const urlParams = new URLSearchParams(window.location.search);
            const productId = parseInt(urlParams.get('id'));
            const product = allProducts.find(p => p.id === productId);
            const qty = parseInt($('.qty-input-v2').val());

            if (product) {
                const existing = cart.find(item => item.id === product.id);
                if (existing) {
                    existing.qty += qty;
                } else {
                    cart.push({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        image: product.image,
                        qty: qty
                    });
                }
                saveCart();
                
                if (redirect) {
                    window.location.href = 'cart.html';
                } else {
                    $(btn).text('Added!').addClass('bg-success text-white border-success');
                    setTimeout(() => {
                        $(btn).html('Add to Cart').removeClass('bg-success text-white border-success');
                    }, 2000);
                }
            }
        }
    }

    // 8. Render Cart Page
    if (currentPage === 'cart') {
        renderCart();
    }

    function renderCart() {
        const cartTbody = $('#cart-items-tbody');
        if (!cartTbody.length) return;

        if (cart.length === 0) {
            $('#empty-cart').removeClass('d-none');
            $('#cart-content').addClass('d-none');
            return;
        }

        $('#empty-cart').addClass('d-none');
        $('#cart-content').removeClass('d-none');
        cartTbody.empty();

        let subtotal = 0;
        cart.forEach((item, index) => {
            const itemTotal = item.price * item.qty;
            subtotal += itemTotal;
            cartTbody.append(`
                <tr>
                    <td>
                        <div class="d-flex align-items-center">
                            <img src="${item.image}" class="cart-item-img me-3">
                            <div>
                                <h6 class="mb-0 fw-bold">${item.name}</h6>
                                <small class="text-muted">ID: #${item.id}</small>
                            </div>
                        </div>
                    </td>
                    <td>LKR ${item.price.toLocaleString()}</td>
                    <td>
                        <div class="qty-selector">
                            <button class="qty-btn cart-minus" data-index="${index}" aria-label="Decrease quantity"><i class="fa-solid fa-minus"></i></button>
                            <input type="text" class="qty-input-v2" value="${item.qty}" readonly aria-label="Quantity">
                            <button class="qty-btn cart-plus" data-index="${index}" aria-label="Increase quantity"><i class="fa-solid fa-plus"></i></button>
                        </div>
                    </td>
                    <td class="fw-bold">LKR ${itemTotal.toLocaleString()}</td>
                    <td>
                        <button class="btn btn-link text-danger remove-item" data-index="${index}"><i class="fa-solid fa-trash-can"></i></button>
                    </td>
                </tr>
            `);
        });

        $('#cart-subtotal').text('LKR ' + subtotal.toLocaleString());
        $('#cart-total').text('LKR ' + subtotal.toLocaleString());
    }

    $(document).on('click', '.cart-plus', function() {
        const index = $(this).data('index');
        cart[index].qty++;
        saveCart();
        renderCart();
    });

    $(document).on('click', '.cart-minus', function() {
        const index = $(this).data('index');
        if (cart[index].qty > 1) {
            cart[index].qty--;
            saveCart();
            renderCart();
        }
    });

    $(document).on('click', '.remove-item', function() {
        const index = $(this).data('index');
        cart.splice(index, 1);
        saveCart();
        renderCart();
    });

    $(document).on('click', '#checkout-btn', function() {
        if (cart.length > 0) {
            alert('Thank you for your purchase! Your order has been placed successfully.');
            cart = [];
            saveCart();
            window.location.href = 'index.html';
        } else {
            alert('Your cart is empty!');
        }
    });

    // Initial load
    updateCartCount();
    loadProducts();
});
