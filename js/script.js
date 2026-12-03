document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.getElementById("primary-nav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const expanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!expanded));
      menuButton.setAttribute(
        "aria-label",
        expanded ? "Open navigation" : "Close navigation",
      );
      nav.classList.toggle("open", !expanded);
    });
  }

  // Catalogue search and genre filtering.
  const search = document.getElementById("book-search");
  const cards = [...document.querySelectorAll(".book-card")];
  const filterButtons = [...document.querySelectorAll(".filter-button")];
  const count = document.getElementById("book-count");
  const noResults = document.getElementById("no-results");
  let activeFilter = "all";
  function updateBooks() {
    if (!cards.length) return;
    const term = (search?.value || "").trim().toLowerCase();
    let visible = 0;
    cards.forEach((card) => {
      const matchesGenre =
        activeFilter === "all" || card.dataset.genre === activeFilter;
      const matchesSearch = (card.dataset.search || "").includes(term);
      const show = matchesGenre && matchesSearch;
      card.hidden = !show;
      if (show) visible++;
    });
    if (count)
      count.textContent = `Showing ${visible} of ${cards.length} titles`;
    if (noResults) noResults.hidden = visible !== 0;
  }
  search?.addEventListener("input", updateBooks);
  filterButtons.forEach((button) =>
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      filterButtons.forEach((item) => {
        item.classList.toggle("active", item === button);
        item.setAttribute("aria-pressed", String(item === button));
      });
      updateBooks();
    }),
  );

  const sort = document.querySelector("#book-sort");
  sort?.addEventListener("change", () => {
    const price = (card) =>
      Number(card.querySelector(".add-cart").dataset.price);
    const ordered = [...cards];
    if (sort.value !== "default")
      ordered.sort(
        (a, b) => (price(a) - price(b)) * (sort.value === "asc" ? 1 : -1),
      );
    ordered.forEach((card) =>
      document.querySelector("#book-grid").append(card),
    );
  });
  const initial = location.hash.slice(1);
  filterButtons.forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.filter === "all"),
    );
    if (initial && button.dataset.filter === initial) button.click();
  });
  document.querySelectorAll("form").forEach((form) =>
    form.addEventListener(
      "invalid",
      () => {
        const status = form.querySelector("[role=status]");
        if (status) status.textContent = "Please check the highlighted fields.";
      },
      true,
    ),
  );
  // Accessible gallery lightbox.
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const closeLightbox = document.querySelector(".lightbox-close");
  document.querySelectorAll(".gallery-item").forEach((button) => {
    button.addEventListener("click", () => {
      if (!lightbox || !lightboxImage) return;
      lightboxImage.src = button.dataset.full;
      lightboxImage.alt =
        button.querySelector("img")?.alt || "Expanded gallery image";
      if (lightboxCaption)
        lightboxCaption.textContent = button.dataset.caption || "";
      if (typeof lightbox.showModal === "function") lightbox.showModal();
      else lightbox.setAttribute("open", "");
    });
  });
  closeLightbox?.addEventListener("click", () => lightbox?.close());
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });

  // Client-side-only contact form demonstration; no personal data is transmitted.
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("form-feedback");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      if (feedback) {
        feedback.textContent =
          "Please check the required fields and try again.";
        feedback.className = "form-feedback error";
      }
      return;
    }
    if (feedback) {
      feedback.textContent =
        "Thank you! Your enquiry has been validated. No message has been sent or stored.";
      feedback.className = "form-feedback success";
    }
    form.reset();
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const key = "readingCornerCartV3";
  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(cart)) cart = [];
  } catch (e) {
    cart = [];
  }
  const money = (n) =>
    new Intl.NumberFormat("en-AU", {
      style: "currency",
      currency: "AUD",
    }).format(n);
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(cart));
    } catch (e) {}
    render();
  };
  function render() {
    document
      .querySelectorAll(".cart-count")
      .forEach((e) => (e.textContent = cart.reduce((n, i) => n + i.qty, 0)));
    const list = document.querySelector("#cart-items");
    if (!list) return;
    list.replaceChildren();
    if (!cart.length) list.textContent = "Your cart is empty.";
    cart.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "cart-row";
      const title = document.createElement("strong");
      title.textContent =
        item.title + (item.ebook ? " · PDF eBook" : " · Print");
      const price = document.createElement("span");
      price.textContent = money(item.price * item.qty);
      const qty = document.createElement("input");
      qty.type = "number";
      qty.min = 1;
      qty.max = 99;
      qty.value = item.qty;
      qty.disabled = !!item.ebook;
      qty.setAttribute("aria-label", "Quantity for " + item.title);
      qty.addEventListener("change", () => {
        item.qty = Math.max(
          1,
          Math.min(99, Math.floor(Number(qty.value) || 1)),
        );
        save();
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove";
      remove.addEventListener("click", () => {
        cart.splice(index, 1);
        save();
      });
      row.append(title, price, qty, remove);
      list.append(row);
    });
    document.querySelector("#cart-total").textContent = money(
      cart.reduce((n, i) => n + i.price * i.qty, 0),
    );
  }
  document.querySelectorAll(".add-cart").forEach((b) =>
    b.addEventListener("click", () => {
      const title = b.closest(".book-card").querySelector("h2").textContent;
      const ebook = b.dataset.ebook || "";
      const item = cart.find((i) => i.title === title && i.ebook === ebook);
      if (item) {
        if (!ebook) item.qty = Math.min(99, item.qty + 1);
      } else
        cart.push({ title, ebook, price: Number(b.dataset.price), qty: 1 });
      save();
      document.querySelector("#cart-feedback").textContent =
        title + " added to cart.";
    }),
  );
  render();
  const form = document.querySelector("#checkout");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const status = document.querySelector("#checkout-status");
    const card = document.querySelector("#card");
    const expiry = document.querySelector("#expiry").value;
    const [m, y] = expiry.split("/").map(Number);
    const now = new Date();
    if (!cart.length) {
      status.textContent = "Add a book before checking out.";
      return;
    }
    if (
      !/^[0-9]{16}$/.test(card.value) ||
      !document.querySelector("#card-name").value.trim()
    ) {
      status.textContent = "Enter a name and exactly 16 digits.";
      return;
    }
    if (new Date(2000 + y, m, 1) <= now) {
      status.textContent = "Choose a future expiry date.";
      return;
    }
    const purchased = cart.filter((i) => i.ebook);
    const orderTotal = money(cart.reduce((n, i) => n + i.price * i.qty, 0));
    const orderCount = cart.reduce((n, i) => n + i.qty, 0);
    const downloads = document.querySelector("#downloads");
    downloads.replaceChildren();
    if (purchased.length) {
      const heading = document.createElement("h3");
      heading.textContent = "Your eBooks are ready";
      downloads.append(heading);
      purchased.forEach((i) => {
        if (!["the-lantern", "paper-garden", "quiet-pages"].includes(i.ebook))
          return;
        const a = document.createElement("a");
        a.href = "ebooks/" + i.ebook + ".pdf";
        a.download = i.ebook + ".pdf";
        a.className = "button button-gold";
        a.textContent = "Download " + i.title;
        downloads.append(a);
      });
    }
    cart = [];
    save();
    form.reset();
    status.textContent = `Checkout complete: ${orderCount} item(s), ${orderTotal}. No charge was made.`;
  });
  const video = document.querySelector("video");
  const status = document.querySelector("#video-status");
  if (video && status) {
    const fail = () => {
      status.textContent =
        "Video unavailable. Check the filename and use an H.264 MP4 with AAC audio. Try running the website through Live Server.";
    };
    video.addEventListener("error", fail);
    video.querySelector("source")?.addEventListener("error", fail);
    video.addEventListener("loadedmetadata", () => (status.textContent = ""));
    video.load();
  }
});
