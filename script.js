"use strict";

// DARK MODE
function initDarkMode() {
  const toggle = document.querySelector(".dark-mode-toggle");
  const html = document.documentElement;

  // Theme is already set by the inline script in <head> to avoid flash.
  // The SVG icons are shown/hidden purely via CSS [data-theme] selectors.
  toggle.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  });
}

// PHOTO & BIRD MICRO-INTERACTIONS
function initPhotoMicroInteractions() {
  const photos = document.querySelectorAll(".photo-item");
  photos.forEach((photo, i) => {
    setTimeout(() => {
      photo.classList.add("settled");
    }, 120 + i * 180);
  });

  // Bird settles into place after user scrolls near it
  const sticker = document.querySelector(".sticker");
  if (!sticker) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setTimeout(() => sticker.classList.add("settled"), 120);
          observer.disconnect();
        }
      });
    },
    { threshold: 0.4 }
  );
  observer.observe(sticker);

}

// SHOP — the inputs hold the selection; the order panel is drawn from them.
function initShop() {
  const TAX_PERCENT = 11;
  const SHIPPING = 500; // cents; only charged when something physical is in the order

  const shop = document.querySelector(".build-section");
  const inputs = [...shop.querySelectorAll(".pick")];
  const lines = shop.querySelector(".order-lines");
  const message = shop.querySelector(".order-message");
  const checkoutBtn = shop.querySelector(".checkout-btn");
  const money = cents => `$${(cents / 100).toFixed(2)}`;

  function makeLine(input) {
    const li = document.createElement("li");
    const name = document.createElement("span");
    const price = document.createElement("span");
    const remove = document.createElement("button");
    name.textContent = input.dataset.name;
    price.textContent = money(input.dataset.price * 100);
    remove.type = "button";
    remove.className = "order-remove";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${input.dataset.name}`);
    remove.addEventListener("click", () => {
      input.checked = false;
      update();
      input.focus({ preventScroll: true });
    });
    li.append(name, price, remove);
    return li;
  }

  function update(note = "Choose a format to get started.") {
    const picked = inputs.filter(i => i.checked);
    const subtotal = picked.reduce((sum, i) => sum + i.dataset.price * 100, 0);
    const ships = picked.some(i => "ships" in i.dataset);
    const shipping = ships ? SHIPPING : 0;
    const tax = Math.round(subtotal * TAX_PERCENT / 100);

    lines.replaceChildren(...picked.map(makeLine));
    message.textContent = picked.length ? "" : note;
    shop.querySelector(".shipping-amount").textContent = picked.length && !ships ? "Free" : money(shipping);
    shop.querySelector(".tax-amount").textContent = money(tax);
    shop.querySelector(".total-amount").textContent = money(subtotal + shipping + tax);
    checkoutBtn.disabled = !picked.length;
  }

  inputs.forEach(i => i.addEventListener("change", () => update()));

  checkoutBtn.addEventListener("click", () => {
    inputs.forEach(i => { i.checked = false; });
    update("Thank you! This is a demo shop, so nothing was charged and nothing will ship.");
  });

  update();
}

// CONTACT FORM VALIDATION
function contactForm() {
  const form = document.querySelector("form");
  const nameInput = form.querySelector("input[aria-label='name']");
  const emailInput = form.querySelector("input[aria-label='email']");
  const phoneInput = form.querySelector("input[aria-label='phone']");
  const commentInput = form.querySelector("textarea[aria-label='comment']");
  const contactPreferenceInputs = form.querySelectorAll("input[name='contact']");

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/;

  function showError(input, message) {
    clearError(input);
    const err = document.createElement("span");
    err.className = "form-error";
    err.textContent = message;
    input.insertAdjacentElement("afterend", err);
    input.classList.add("input-error");
  }

  function clearError(input) {
    const next = input.nextElementSibling;
    if (next && next.classList.contains("form-error")) next.remove();
    input.classList.remove("input-error");
  }

  function getPreference() {
    for (const r of contactPreferenceInputs) {
      if (r.checked) return r.value;
    }
    return null;
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    [nameInput, emailInput, phoneInput, commentInput].forEach(clearError);

    let valid = true;
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const comment = commentInput.value.trim();
    const preference = getPreference();

    if (!name) { showError(nameInput, "Name is required."); valid = false; }
    if (!comment) { showError(commentInput, "Comment is required."); valid = false; }

    if (!preference) {
      const prefGroup = form.querySelector(".radio-group");
      let prefErr = prefGroup.nextElementSibling;
      if (!prefErr || !prefErr.classList.contains("form-error")) {
        const err = document.createElement("span");
        err.className = "form-error";
        err.textContent = "Please select a contact preference.";
        prefGroup.insertAdjacentElement("afterend", err);
      }
      valid = false;
    } else {
      const prefErr = form.querySelector(".radio-group + .form-error");
      if (prefErr) prefErr.remove();

      if (preference === "email") {
        if (!email) { showError(emailInput, "Email is required for your selected preference."); valid = false; }
        else if (!emailRegex.test(email)) { showError(emailInput, "Please enter a valid email address."); valid = false; }
      } else if (preference === "phone") {
        if (!phone) { showError(phoneInput, "Phone is required for your selected preference."); valid = false; }
        else if (!phoneRegex.test(phone)) { showError(phoneInput, "Please enter a valid phone number."); valid = false; }
      }
    }

    if (!valid) return;

    console.log("Thank you for reaching out! This is a simulated product.");
    form.reset();

    let old = document.querySelector(".thank-you");
    if (old) old.remove();

    const msg = document.createElement("p");
    msg.className = "thank-you";
    msg.textContent = "Thank you for reaching out! This is a simulated product.";
    form.insertAdjacentElement("afterend", msg);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initDarkMode();
  initPhotoMicroInteractions();
  initShop();
  contactForm();
});
