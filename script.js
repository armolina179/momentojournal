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

// COST CALCULATOR
function costCalc() {
  const TAX_RATE = 0.11;
  const SHIPPING_RATE = 5.00;

  let selectedFormat = null;
  let selectedAddons = new Set();

  const subtotalBox = document.querySelector(".subtotal-box .item-row");
  const shippingEl = document.querySelector(".shipping-amount");
  const taxEl = document.querySelector(".tax-amount");
  const totalBox = document.querySelector(".total-box");
  const checkoutBtn = document.querySelector(".checkout-btn");
  const formatItems = document.querySelectorAll(".format-item");
  const addonItems = document.querySelectorAll(".addon-item");

  function getSubtotal() {
    let total = selectedFormat ? selectedFormat.price : 0;
    selectedAddons.forEach(addon => total += addon.price);
    return total;
  }

  function makeDottedRow(name, amount) {
    const row = document.createElement("div");
    row.className = "dotted-row";
    row.innerHTML = `<span class="row-name">${name}</span><span class="row-dots"></span><span class="row-amount">${amount}</span>`;
    return row;
  }

  function updateDisplay() {
    subtotalBox.innerHTML = "";

    const subtotal = getSubtotal();

    if (selectedFormat) {
      subtotalBox.appendChild(makeDottedRow(selectedFormat.name, selectedFormat.price.toFixed(2)));
    }

    selectedAddons.forEach(addon => {
      subtotalBox.appendChild(makeDottedRow(addon.name, addon.price.toFixed(2)));
    });

    if (subtotal === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-row";
      empty.textContent = "No items selected";
      subtotalBox.appendChild(empty);
    }

    const shipping = subtotal > 0 ? SHIPPING_RATE : 0;
    const tax = subtotal * TAX_RATE;
    const total = subtotal + shipping + tax;

    shippingEl.textContent = shipping.toFixed(2);
    taxEl.textContent = tax.toFixed(2);
    totalBox.textContent = `$${total.toFixed(2)}`;
  }

  function setToggleBtn(item, active) {
    const btn = item.querySelector(".item-toggle");
    if (!btn) return;
    btn.textContent = active ? "−" : "+";
    btn.classList.toggle("active", active);
  }

  formatItems.forEach(item => {
    item.querySelector(".item-toggle").addEventListener("click", e => {
      e.stopPropagation();
      const name = item.dataset.name;
      const price = parseFloat(item.dataset.price);

      if (selectedFormat && selectedFormat.name === name) {
        selectedFormat = null;
        item.classList.remove("selected");
        setToggleBtn(item, false);
      } else {
        formatItems.forEach(f => { f.classList.remove("selected"); setToggleBtn(f, false); });
        selectedFormat = { name, price };
        item.classList.add("selected");
        setToggleBtn(item, true);
      }
      updateDisplay();
    });
  });

  addonItems.forEach(item => {
    item.querySelector(".item-toggle").addEventListener("click", e => {
      e.stopPropagation();
      const name = item.dataset.name;
      const price = parseFloat(item.dataset.price);

      const existing = [...selectedAddons].find(a => a.name === name);
      if (existing) {
        selectedAddons.delete(existing);
        item.classList.remove("selected");
        setToggleBtn(item, false);
      } else {
        selectedAddons.add({ name, price });
        item.classList.add("selected");
        setToggleBtn(item, true);
      }
      updateDisplay();
    });
  });

  checkoutBtn.addEventListener("click", () => {
    if (!selectedFormat && selectedAddons.size === 0) {
      alert("Please select a journal format before checking out.");
      return;
    }
    console.log("Thank you for placing your order! This is a simulated product.");
    selectedFormat = null;
    selectedAddons.clear();
    formatItems.forEach(f => { f.classList.remove("selected"); setToggleBtn(f, false); });
    addonItems.forEach(a => { a.classList.remove("selected"); setToggleBtn(a, false); });
    updateDisplay();
  });

  updateDisplay();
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
  costCalc();
  contactForm();
});
