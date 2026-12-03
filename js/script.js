
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* ==============================================
       1. Footer copyright year
       ============================================== */

    const year = document.querySelector("#year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }


    /* ==============================================
       2. Responsive navigation
       ============================================== */

    const menuToggle = document.querySelector(".menu-toggle");
    const primaryNav = document.querySelector("#primary-nav");

    function closeMenu() {
        if (!menuToggle || !primaryNav) {
            return;
        }

        primaryNav.classList.remove("open");

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");

        menuToggle.textContent = "☰";
    }

    if (menuToggle && primaryNav) {

        menuToggle.addEventListener("click", () => {

            const isOpen = primaryNav.classList.toggle("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Close navigation" : "Open navigation"
            );

            menuToggle.textContent = isOpen ? "×" : "☰";

        });

        primaryNav.querySelectorAll("a").forEach((link) => {

            link.addEventListener("click", closeMenu);

        });

        document.addEventListener("keydown", (event) => {

            if (
                event.key === "Escape" &&
                primaryNav.classList.contains("open")
            ) {
                closeMenu();
                menuToggle.focus();
            }

        });

        document.addEventListener("click", (event) => {

            if (
                !primaryNav.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                closeMenu();
            }

        });

        const desktopScreen = window.matchMedia(
            "(min-width: 1024px)"
        );

        desktopScreen.addEventListener("change", (event) => {

            if (event.matches) {
                closeMenu();
            }

        });

    }


    /* ==============================================
       3. Book catalogue search and filtering
       ============================================== */

    const bookGrid = document.querySelector("#book-grid");
    const searchInput = document.querySelector("#book-search");
    const filterButtons = document.querySelectorAll(".filter-button");
    const sortSelect = document.querySelector("#book-sort");
    const bookCount = document.querySelector("#book-count");
    const noResults = document.querySelector("#no-results");

    if (bookGrid) {

        const bookCards = Array.from(
            bookGrid.querySelectorAll(".book-card")
        );

        let activeGenre = "all";

        function normaliseText(value) {

            return String(value)
                .toLowerCase()
                .replace(/[^a-z0-9\s]/g, "")
                .trim();

        }

        function updateCatalogue() {

            const searchTerm = normaliseText(
                searchInput ? searchInput.value : ""
            );

            let visibleCount = 0;

            bookCards.forEach((card) => {

                const bookGenre = card.dataset.genre;

                const searchableText = normaliseText(
                    card.dataset.search || card.textContent
                );

                const matchesGenre =
                    activeGenre === "all" ||
                    bookGenre === activeGenre;

                const matchesSearch =
                    searchableText.includes(searchTerm);

                const isVisible =
                    matchesGenre && matchesSearch;

                card.hidden = !isVisible;

                if (isVisible) {
                    visibleCount += 1;
                }

            });

            if (bookCount) {

                bookCount.textContent =
                    `Showing ${visibleCount} ` +
                    `${visibleCount === 1 ? "title" : "titles"}`;

            }

            if (noResults) {
                noResults.hidden = visibleCount !== 0;
            }

        }

        function setGenre(genre) {

            activeGenre = genre;

            filterButtons.forEach((button) => {

                const isActive =
                    button.dataset.filter === genre;

                button.classList.toggle("active", isActive);

                button.setAttribute(
                    "aria-pressed",
                    String(isActive)
                );

            });

            updateCatalogue();

        }

        filterButtons.forEach((button) => {

            button.addEventListener("click", () => {

                setGenre(button.dataset.filter);

            });

        });

        if (searchInput) {

            searchInput.addEventListener(
                "input",
                updateCatalogue
            );

        }


        /* Read genre from homepage category links */

        const pageParameters = new URLSearchParams(
            window.location.search
        );

        const requestedGenre = pageParameters.get("genre");

        const allowedGenres = [
            "all",
            "fiction",
            "classics",
            "nonfiction"
        ];

        if (allowedGenres.includes(requestedGenre)) {

            setGenre(requestedGenre);

        } else {

            updateCatalogue();

        }


        /* Sort books by print price */

        function getPrintPrice(card) {

            const printButton = card.querySelector(
                ".add-cart:not([data-ebook])"
            );

            return printButton
                ? Number(printButton.dataset.price)
                : 0;

        }

        if (sortSelect) {

            sortSelect.addEventListener("change", () => {

                const sortedCards = [...bookCards];

                if (sortSelect.value === "asc") {

                    sortedCards.sort((first, second) => {

                        return getPrintPrice(first) -
                            getPrintPrice(second);

                    });

                } else if (sortSelect.value === "desc") {

                    sortedCards.sort((first, second) => {

                        return getPrintPrice(second) -
                            getPrintPrice(first);

                    });

                }

                sortedCards.forEach((card) => {

                    bookGrid.appendChild(card);

                });

                updateCatalogue();

            });

        }

    }


    /* ==============================================
       4. Gallery lightbox
       ============================================== */

    const lightbox = document.querySelector("#lightbox");

    const lightboxImage = document.querySelector(
        "#lightbox-image"
    );

    const lightboxCaption = document.querySelector(
        "#lightbox-caption"
    );

    const lightboxClose = document.querySelector(
        ".lightbox-close"
    );

    const galleryItems = document.querySelectorAll(
        ".gallery-item"
    );

    let previousGalleryFocus = null;

    if (lightbox && lightboxImage) {

        galleryItems.forEach((item) => {

            item.addEventListener("click", () => {

                const thumbnail = item.querySelector("img");

                if (!thumbnail) {
                    return;
                }

                previousGalleryFocus = item;

                lightboxImage.src =
                    item.dataset.full ||
                    thumbnail.getAttribute("src");

                lightboxImage.alt = thumbnail.alt;

                if (lightboxCaption) {

                    lightboxCaption.textContent =
                        item.dataset.caption ||
                        thumbnail.alt;

                }

                if (typeof lightbox.showModal === "function") {

                    if (!lightbox.open) {
                        lightbox.showModal();
                    }

                } else {

                    lightbox.setAttribute("open", "");

                }

                if (lightboxClose) {
                    lightboxClose.focus();
                }

            });

        });

        function closeLightbox() {

            if (typeof lightbox.close === "function") {

                lightbox.close();

            } else {

                lightbox.removeAttribute("open");

                if (previousGalleryFocus) {
                    previousGalleryFocus.focus();
                }

            }

        }

        if (lightboxClose) {

            lightboxClose.addEventListener(
                "click",
                closeLightbox
            );

        }

        lightbox.addEventListener("click", (event) => {

            if (event.target !== lightbox) {
                return;
            }

            const bounds = lightbox.getBoundingClientRect();

            const clickedOutside =
                event.clientX < bounds.left ||
                event.clientX > bounds.right ||
                event.clientY < bounds.top ||
                event.clientY > bounds.bottom;

            if (clickedOutside) {
                closeLightbox();
            }

        });

        lightbox.addEventListener("close", () => {

            if (previousGalleryFocus) {
                previousGalleryFocus.focus();
            }

        });

    }


    /* ==============================================
       5. Video availability feedback
       ============================================== */

    const packingVideo = document.querySelector(
        ".video-frame video"
    );

    const videoStatus = document.querySelector(
        "#video-status"
    );

    if (packingVideo && videoStatus) {

        function showVideoError() {

            videoStatus.textContent =
                "The video is currently unavailable.";

        }

        packingVideo.addEventListener(
            "error",
            showVideoError
        );

        const videoSource = packingVideo.querySelector(
            "source"
        );

        if (videoSource) {

            videoSource.addEventListener(
                "error",
                showVideoError
            );

        }

        packingVideo.addEventListener(
            "loadedmetadata",
            () => {

                videoStatus.textContent = "";

            }
        );

    }


    /* ==============================================
       6. Contact form validation
       ============================================== */

    const contactForm = document.querySelector(
        "#contact-form"
    );

    const formFeedback = document.querySelector(
        "#form-feedback"
    );

    if (contactForm && formFeedback) {

        const nameInput = document.querySelector("#name");
        const emailInput = document.querySelector("#email");
        const subjectInput = document.querySelector("#subject");
        const messageInput = document.querySelector("#message");

        function showFormFeedback(message, type) {

            formFeedback.textContent = message;

            formFeedback.classList.remove(
                "success",
                "error"
            );

            formFeedback.classList.add(type);

        }

        contactForm.addEventListener(
            "invalid",
            () => {

                showFormFeedback(
                    "Please complete all required fields correctly.",
                    "error"
                );

            },
            true
        );

        contactForm.addEventListener("input", (event) => {

            if (
                typeof event.target.setCustomValidity ===
                "function"
            ) {

                event.target.setCustomValidity("");

            }

            formFeedback.textContent = "";

            formFeedback.classList.remove(
                "success",
                "error"
            );

        });

        contactForm.addEventListener("submit", (event) => {

            event.preventDefault();

            if (
                !nameInput ||
                !emailInput ||
                !subjectInput ||
                !messageInput
            ) {
                return;
            }

            const name = nameInput.value.trim();

            const email = emailInput.value.trim();

            const subject = subjectInput.value;

            const message = messageInput.value.trim();

            const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (name.length < 2) {

                nameInput.setCustomValidity(
                    "Please enter at least two characters."
                );

                showFormFeedback(
                    "Please enter a valid name.",
                    "error"
                );

                nameInput.reportValidity();
                nameInput.focus();

                return;

            }

            if (!emailPattern.test(email)) {

                emailInput.setCustomValidity(
                    "Please enter a valid email address."
                );

                showFormFeedback(
                    "Please enter a valid email address.",
                    "error"
                );

                emailInput.reportValidity();
                emailInput.focus();

                return;

            }

            if (!subject) {

                showFormFeedback(
                    "Please select an enquiry subject.",
                    "error"
                );

                subjectInput.focus();

                return;

            }

            if (message.length < 10) {

                messageInput.setCustomValidity(
                    "Please enter at least ten characters."
                );

                showFormFeedback(
                    "Your message must contain at least ten characters.",
                    "error"
                );

                messageInput.reportValidity();
                messageInput.focus();

                return;

            }

            if (!contactForm.checkValidity()) {

                contactForm.reportValidity();

                return;

            }

            showFormFeedback(
                "Your enquiry has passed validation. " +
                "No message has been transmitted.",
                "success"
            );

            contactForm.reset();

        });

    }


    /* ==============================================
       7. Shopping cart configuration
       ============================================== */

    const STORAGE_KEY = "readingCornerCart";

    const allowedEbooks = [
        "the-lantern",
        "paper-garden",
        "quiet-pages"
    ];

    const cartItems = document.querySelector("#cart-items");
    const cartTotal = document.querySelector("#cart-total");
    const cartFeedback = document.querySelector("#cart-feedback");

    const checkoutForm = document.querySelector("#checkout");

    const checkoutStatus = document.querySelector(
        "#checkout-status"
    );

    const downloads = document.querySelector("#downloads");

    const currencyFormatter = new Intl.NumberFormat(
        "en-AU",
        {
            style: "currency",
            currency: "AUD"
        }
    );

    function money(amount) {

        return currencyFormatter.format(amount);

    }


    /* ==============================================
       8. Load saved shopping cart
       ============================================== */

    function loadCart() {

        try {

            const storedCart = localStorage.getItem(
                STORAGE_KEY
            );

            if (!storedCart) {
                return [];
            }

            const parsedCart = JSON.parse(storedCart);

            if (!Array.isArray(parsedCart)) {
                return [];
            }

            return parsedCart
                .filter((item) => {

                    return (
                        item &&
                        typeof item.title === "string" &&
                        item.title.trim().length > 0 &&
                        Number.isFinite(Number(item.price)) &&
                        Number(item.price) > 0 &&
                        Number.isInteger(Number(item.qty)) &&
                        Number(item.qty) >= 1
                    );

                })
                .map((item) => {

                    const ebook = allowedEbooks.includes(
                        item.ebook
                    )
                        ? item.ebook
                        : "";

                    const format = ebook
                        ? "PDF eBook"
                        : "Print";

                    return {

                        id: `${item.title}-${format}`,

                        title: item.title,

                        price: Number(item.price),

                        qty: ebook
                            ? 1
                            : Math.min(99, Number(item.qty)),

                        ebook,

                        format

                    };

                });

        } catch (error) {

            console.warn(
                "The saved cart could not be loaded.",
                error
            );

            return [];

        }

    }

    let cart = loadCart();


    /* ==============================================
       9. Save cart and update navigation counter
       ============================================== */

    function updateCartCount() {

        const count = cart.reduce(
            (total, item) => total + item.qty,
            0
        );

        document.querySelectorAll(".cart-count")
            .forEach((element) => {

                element.textContent = count;

            });

    }

    function saveCart() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(cart)
            );

        } catch (error) {

            console.warn(
                "The shopping cart could not be saved.",
                error
            );

            if (cartFeedback) {

                cartFeedback.textContent =
                    "Browser storage is unavailable. " +
                    "Your cart may not persist between pages.";

            }

        }

        updateCartCount();
        renderCart();

    }


    /* ==============================================
       10. Add books to shopping cart
       ============================================== */

    document.querySelectorAll(".add-cart")
        .forEach((button) => {

            button.addEventListener("click", () => {

                const bookCard = button.closest(".book-card");

                if (!bookCard) {
                    return;
                }

                const titleElement = bookCard.querySelector(
                    ".book-info h2"
                );

                if (!titleElement) {
                    return;
                }

                const title = titleElement.textContent.trim();

                const price = Number(button.dataset.price);

                if (!Number.isFinite(price) || price <= 0) {
                    return;
                }

                const ebook = allowedEbooks.includes(
                    button.dataset.ebook
                )
                    ? button.dataset.ebook
                    : "";

                const format = ebook
                    ? "PDF eBook"
                    : "Print";

                const itemId = `${title}-${format}`;

                const existingItem = cart.find(
                    (item) => item.id === itemId
                );

                if (existingItem) {

                    if (ebook) {

                        if (cartFeedback) {

                            cartFeedback.textContent =
                                `${title} is already in your cart.`;

                        }

                        return;

                    }

                    if (existingItem.qty >= 99) {

                        if (cartFeedback) {

                            cartFeedback.textContent =
                                "The maximum quantity is 99.";

                        }

                        return;

                    }

                    existingItem.qty += 1;

                } else {

                    cart.push({

                        id: itemId,

                        title,

                        price,

                        qty: 1,

                        ebook,

                        format

                    });

                }

                if (cartFeedback) {

                    cartFeedback.textContent =
                        `${title} (${format}) added to your cart.`;

                }

                saveCart();

                const originalText = button.textContent;

                button.textContent = "Added ✓";
                button.disabled = true;

                window.setTimeout(() => {

                    button.textContent = originalText;
                    button.disabled = false;

                }, 900);

            });

        });


    /* ==============================================
       11. Display shopping cart items
       ============================================== */

    function renderCart() {

        if (!cartItems || !cartTotal) {
            return;
        }

        cartItems.replaceChildren();

        if (cart.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.className = "cart-empty";

            emptyMessage.textContent =
                "Your cart is empty. Explore our collection " +
                "to discover your next favourite book.";

            cartItems.appendChild(emptyMessage);

            cartTotal.textContent = money(0);

            return;

        }

        cart.forEach((item) => {

            const row = document.createElement("div");

            row.className = "cart-row";


            /* Book title and edition */

            const bookDetails = document.createElement("div");

            const title = document.createElement("strong");

            title.textContent = item.title;

            const format = document.createElement("small");

            format.textContent = item.format;

            bookDetails.append(title, format);


            /* Item price */

            const price = document.createElement("span");

            price.className = "cart-price";

            price.textContent = money(
                item.price * item.qty
            );


            /* Quantity control */

            const quantity = document.createElement("input");

            quantity.type = "number";
            quantity.min = "1";
            quantity.max = item.ebook ? "1" : "99";
            quantity.step = "1";
            quantity.value = item.qty;

            quantity.setAttribute(
                "aria-label",
                `Quantity for ${item.title} (${item.format})`
            );

            if (item.ebook) {
                quantity.readOnly = true;
            }

            quantity.addEventListener("change", () => {

                let newQuantity = Number(quantity.value);

                if (!Number.isFinite(newQuantity)) {

                    newQuantity = 1;

                }

                newQuantity = Math.floor(newQuantity);

                newQuantity = Math.max(
                    1,
                    Math.min(99, newQuantity)
                );

                item.qty = item.ebook
                    ? 1
                    : newQuantity;

                saveCart();

                const quantityControls =
                    cartItems.querySelectorAll(
                        'input[type="number"]'
                    );

                const updatedControl = Array.from(
                    quantityControls
                ).find((control) => {

                    return control.getAttribute("aria-label") ===
                        `Quantity for ${item.title} (${item.format})`;

                });

                if (updatedControl) {
                    updatedControl.focus();
                }

            });


            /* Remove item button */

            const removeButton = document.createElement("button");

            removeButton.type = "button";

            removeButton.textContent = "Remove";

            removeButton.setAttribute(
                "aria-label",
                `Remove ${item.title} (${item.format})`
            );

            removeButton.addEventListener("click", () => {

                cart = cart.filter(
                    (cartItem) => cartItem.id !== item.id
                );

                saveCart();

                const nextButton = cartItems.querySelector(
                    "button"
                );

                if (nextButton) {

                    nextButton.focus();

                } else {

                    const continueLink = document.querySelector(
                        ".cart-layout .text-link"
                    );

                    if (continueLink) {
                        continueLink.focus();
                    }

                }

            });

            row.append(
                bookDetails,
                price,
                quantity,
                removeButton
            );

            cartItems.appendChild(row);

        });

        const total = cart.reduce(
            (sum, item) => sum + item.price * item.qty,
            0
        );

        cartTotal.textContent = money(total);

    }


    /* ==============================================
       12. Demo order checkout
       No payment or personal information collected
       ============================================== */

    function showCheckoutStatus(message, type) {

        if (!checkoutStatus) {
            return;
        }

        checkoutStatus.textContent = message;

        checkoutStatus.classList.remove(
            "success",
            "error"
        );

        checkoutStatus.classList.add(type);

    }

    if (checkoutForm) {

        checkoutForm.addEventListener("submit", (event) => {

            event.preventDefault();

            if (cart.length === 0) {

                showCheckoutStatus(
                    "Please add a book before placing an order.",
                    "error"
                );

                return;

            }

            const purchasedBooks = [...cart];

            const orderTotal = purchasedBooks.reduce(
                (total, item) => total + item.price * item.qty,
                0
            );

            const orderCount = purchasedBooks.reduce(
                (total, item) => total + item.qty,
                0
            );

            const purchasedEbooks = purchasedBooks.filter(
                (item) => allowedEbooks.includes(item.ebook)
            );


            /* Display PDF download links */

            if (downloads) {

                downloads.replaceChildren();

                if (purchasedEbooks.length > 0) {

                    const heading = document.createElement("h3");

                    heading.textContent =
                        "Your eBooks are ready";

                    downloads.appendChild(heading);

                    const instructions =
                        document.createElement("p");

                    instructions.textContent =
                        "Select a title below to download " +
                        "your PDF edition.";

                    downloads.appendChild(instructions);

                    purchasedEbooks.forEach((item) => {

                        const link = document.createElement("a");

                        link.href =
                            `ebooks/${item.ebook}.pdf`;

                        link.download =
                            `${item.ebook}.pdf`;

                        link.className =
                            "button button-gold";

                        link.textContent =
                            `Download ${item.title} (PDF)`;

                        downloads.appendChild(link);

                    });

                }

            }


            /* Clear cart after successful demo order */

            cart = [];

            saveCart();

            showCheckoutStatus(

                `Demo order complete: ${orderCount} ` +
                `${orderCount === 1 ? "item" : "items"}, ` +
                `${money(orderTotal)}. No charge was made.`,

                "success"

            );

        });

    }


    /* ==============================================
       13. Synchronise cart between browser tabs
       ============================================== */

    window.addEventListener("storage", (event) => {

        if (
            event.key === STORAGE_KEY ||
            event.key === null
        ) {

            cart = loadCart();

            updateCartCount();
            renderCart();

        }

    });


    /* ==============================================
       14. Initialise cart on page load
       ============================================== */

    updateCartCount();
    renderCart();

});
