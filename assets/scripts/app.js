// Be careful when changing this website or this JavaScript file. Retest JavaScript regularly to catch regressions.
const STORAGE_KEY = "pisciniste-site-content-v6";

const defaults = {
  content: {
    companyName: "Azur Piscines",
    tagline: "Artisan pisciniste près de chez vous",
    heroTitle: "Votre piscine, bien construite.",
    heroText: "Construction, rénovation et entretien, de l'étude du terrain jusqu'à la mise en eau.",
    serviceConstructionTitle: "Construction",
    serviceConstructionText: "Étude du terrain, choix des équipements, terrassement, structure, filtration et finitions.",
    serviceRenovationTitle: "Rénovation",
    serviceRenovationText: "Remplacement de liner, reprise des margelles, modernisation de la filtration et amélioration du confort.",
    serviceEntretienTitle: "Entretien",
    serviceEntretienText: "Mise en route, hivernage, analyse de l'eau, nettoyage, réglages et suivi technique.",
    contactTitle: "Votre projet",
    phone: "06 00 00 00 00",
    email: "contact@azur-piscines.fr",
    serviceArea: "Votre ville et alentours",
    openingHours: "Lun - Ven : 8h30 - 18h"
  },
  photos: [
    {
      id: "structure-bassin",
      title: "Structure du bassin",
      category: "Construction neuve",
      description: "Avant la pose du revêtement, nous vérifions les niveaux et les passages de tuyaux.",
      src: "assets/images/chantier-structure-bassin.png"
    },
    {
      id: "construction",
      title: "Terrasse en bois",
      category: "Construction",
      description: "Une plage en bois longe le bassin et relie la piscine au jardin.",
      src: "assets/images/catalogue-construction.png"
    },
    {
      id: "renovation",
      title: "Rénovation du bassin",
      category: "Rénovation",
      description: "Nous avons remplacé le liner et repris les abords de la piscine.",
      src: "assets/images/catalogue-renovation.png"
    },
    {
      id: "liner",
      title: "Pose du liner",
      category: "Rénovation",
      description: "Pose d'un liner neuf avec contrôle des angles, de la ligne d'eau et des pièces à sceller.",
      src: "assets/images/renovation-liner.png"
    },
    {
      id: "local-technique",
      title: "Local technique",
      category: "Équipements",
      description: "Installation propre de la pompe, du filtre, des vannes et du traitement pour simplifier l'entretien.",
      src: "assets/images/local-technique-filtration.png"
    },
    {
      id: "volet-securite",
      title: "Volet automatique",
      category: "Sécurité",
      description: "Ajout d'un volet automatique pour protéger le bassin, limiter les pertes de chaleur et sécuriser l'accès.",
      src: "assets/images/volet-securite.png"
    },
    {
      id: "mini-piscine",
      title: "Mini-piscine",
      category: "Construction compacte",
      description: "Solution compacte pour profiter d'un vrai bassin dans un espace extérieur réduit.",
      src: "assets/images/mini-piscine.png"
    },
    {
      id: "entretien",
      title: "Remise en service",
      category: "Entretien",
      description: "Nettoyage, contrôle de l'eau et vérification des équipements pour retrouver une piscine prête à l'usage.",
      src: "assets/images/catalogue-entretien.png"
    },
    {
      id: "mise-en-route",
      title: "Entretien de printemps",
      category: "Entretien",
      description: "Intervention de printemps avec contrôle du traitement, de la filtration et de la propreté du bassin.",
      src: "assets/images/entretien-mise-en-route.png"
    },
    {
      id: "pompe-a-chaleur",
      title: "Pompe à chaleur",
      category: "Confort et chauffage",
      description: "Raccordement d'un équipement de chauffage pour prolonger la saison de baignade.",
      src: "assets/images/pompe-a-chaleur.png"
    }
  ]
};

let state = loadState();

function cloneDefaults() {
  return JSON.parse(JSON.stringify(defaults));
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return cloneDefaults();
    const parsed = JSON.parse(saved);
    return {
      content: { ...defaults.content, ...parsed.content },
      photos: normalizePhotos(Array.isArray(parsed.photos) ? parsed.photos : defaults.photos)
    };
  } catch {
    return cloneDefaults();
  }
}

function normalizePhotos(photos) {
  return photos.map((photo) => ({
    ...photo,
    description: photo.description || ""
  }));
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function applyContent() {
  document.querySelectorAll("[data-field]").forEach((node) => {
    const key = node.dataset.field;
    const value = state.content[key] || "";

    if (key === "heroTitle" && node.classList.contains("hero-title")) {
      const parts = value.split(",");
      node.querySelector(".hero-title-top").textContent = parts.shift().trim() + ",";
      node.querySelector(".hero-title-bottom").textContent = parts.join(",").trim().replace(/[.]$/, "") || "bien construite";
      node.setAttribute("aria-label", value);
      return;
    }

    node.textContent = value;

    if (key === "phone" && node.tagName === "A") {
      node.href = `tel:${value.replace(/\s/g, "")}`;
    }

    if (key === "email" && node.tagName === "A") {
      node.href = `mailto:${value}`;
    }
  });
}

function galleryCard(photo) {
  const card = document.createElement("article");
  card.className = "gallery-card";
  card.innerHTML = `
    <img src="${escapeHtml(photo.src)}" loading="lazy" alt="${escapeHtml(photo.title)}">
      <div>
        <h2>${escapeHtml(photo.title)}</h2>
        <p>${escapeHtml(photo.category)}</p>
        ${photo.description ? `<p class="gallery-description">${escapeHtml(photo.description)}</p>` : ""}
      </div>
  `;
  return card;
}

function renderGallery(selector, photos) {
  const gallery = document.querySelector(selector);
  if (!gallery) return;

  gallery.innerHTML = "";
  photos.forEach((photo) => gallery.appendChild(galleryCard(photo)));
}

function setupMobileGalleryToggle() {
  const gallery = document.querySelector("#full-gallery");
  const toggle = document.querySelector("#gallery-toggle");
  if (!gallery || !toggle) return;

  const mobileQuery = window.matchMedia("(max-width: 700px)");
  let expanded = false;

  function sync() {
    const cards = [...gallery.querySelectorAll(".gallery-card")];
    const shouldLimit = mobileQuery.matches && cards.length > 3;

    toggle.hidden = !shouldLimit;
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.textContent = expanded ? "Voir moins" : "Voir plus";

    cards.forEach((card, index) => {
      card.hidden = shouldLimit && !expanded && index >= 3;
    });
  }

  toggle.addEventListener("click", () => {
    expanded = !expanded;
    sync();
    if (!expanded) gallery.scrollIntoView({ block: "start" });
  });

  mobileQuery.addEventListener("change", () => {
    expanded = false;
    sync();
  });

  sync();
}

// Leave page scrolling, pinch zoom and button taps to the browser.
function bindSwipe(carousel, advance) {
  let start = null;
  const passive = { passive: true };
  carousel.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, passive);
  carousel.addEventListener("touchcancel", () => { start = null; }, passive);
  carousel.addEventListener("touchend", event => {
    const origin = start;
    start = null;
    if (!origin || event.touches.length) return;
    const finger = event.changedTouches[0];
    const dx = finger.clientX - origin.clientX;
    const dy = finger.clientY - origin.clientY;
    if (Math.abs(dx) < 36 || Math.abs(dx) <= Math.abs(dy) * 1.4) return;
    carousel.classList.add("has-swiped");
    advance(dx < 0 ? 1 : -1);
  }, passive);
}

function renderFeaturedCarousel(photos) {
  const track = document.querySelector("#featured-carousel");
  const dots = document.querySelector("#featured-carousel-dots");
  if (!track || !dots) return;

  let activeIndex = 0;
  const featuredPhotos = photos.slice(0, 3);
  const carousel = track.closest(".carousel");
  const controls = carousel.querySelectorAll(".carousel-control");
  carousel.closest("section").hidden = !featuredPhotos.length;
  if (!featuredPhotos.length) return;
  controls.forEach(button => { button.hidden = featuredPhotos.length === 1; });
  dots.hidden = featuredPhotos.length === 1;

  track.innerHTML = "";
  dots.innerHTML = "";

  featuredPhotos.forEach((photo, index) => {
    const slide = document.createElement("article");
    slide.className = "carousel-slide";
    slide.setAttribute("aria-hidden", index === 0 ? "false" : "true");
    slide.innerHTML = `
      <img src="${escapeHtml(photo.src)}" loading="lazy" alt="${escapeHtml(photo.title)}">
      <div class="carousel-caption">
        <h3>${escapeHtml(photo.title)}</h3>
        ${photo.description ? `<span>${escapeHtml(photo.description)}</span>` : ""}
      </div>
    `;
    track.appendChild(slide);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("aria-label", `Voir le chantier ${index + 1}`);
    dot.addEventListener("click", () => showSlide(index));
    dots.appendChild(dot);
  });

  const slides = [...track.querySelectorAll(".carousel-slide")];
  const dotButtons = [...dots.querySelectorAll(".carousel-dot")];

  function showSlide(index) {
    activeIndex = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${activeIndex * 100}%)`;
    slides.forEach((slide, slideIndex) => {
      slide.setAttribute("aria-hidden", slideIndex === activeIndex ? "false" : "true");
    });
    dotButtons.forEach((dot, dotIndex) => {
      dot.setAttribute("aria-current", String(dotIndex === activeIndex));
    });
  }

  document.querySelector("[data-carousel-prev]")?.addEventListener("click", () => showSlide(activeIndex - 1));
  document.querySelector("[data-carousel-next]")?.addEventListener("click", () => showSlide(activeIndex + 1));
  if (slides.length > 1) {
    bindSwipe(carousel, direction => showSlide(activeIndex + direction));
    carousel.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      showSlide(activeIndex + (event.key === "ArrowLeft" ? -1 : 1));
      if (dots.contains(event.target)) dotButtons[activeIndex].focus({ preventScroll: true });
    });
  }
  showSlide(0);
}

function renderAdminGallery() {
  const adminGallery = document.querySelector("#admin-gallery");
  if (!adminGallery) return;

  adminGallery.innerHTML = "";
  state.photos.forEach((photo, index) => {
    const item = document.createElement("article");
    item.className = "gallery-card admin-gallery-card";
    item.innerHTML = `
      <img src="${escapeHtml(photo.src)}" loading="lazy" alt="${escapeHtml(photo.title)}">
      <div class="admin-card-body">
        <p class="admin-card-index">Position ${index + 1}${index < 3 ? " - Accueil" : ""}</p>
        <h3>${escapeHtml(photo.title)}</h3>
        <p>${escapeHtml(photo.category)}</p>
        ${photo.description ? `<p>${escapeHtml(photo.description)}</p>` : ""}
        <div class="photo-order-actions">
          <button type="button" title="Avancer dans la galerie" data-move="up" data-id="${escapeHtml(photo.id)}" ${index === 0 ? "disabled" : ""}>&larr;</button>
          <button type="button" title="Reculer dans la galerie" data-move="down" data-id="${escapeHtml(photo.id)}" ${index === state.photos.length - 1 ? "disabled" : ""}>&rarr;</button>
          <button type="button" data-edit="${escapeHtml(photo.id)}">Modifier</button>
          <button class="danger-button" type="button" data-delete="${escapeHtml(photo.id)}">Supprimer</button>
        </div>
      </div>
    `;
    adminGallery.appendChild(item);
  });
}

function movePhoto(id, direction) {
  const index = state.photos.findIndex((photo) => photo.id === id);
  if (index === -1) return;

  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= state.photos.length) return;

  const [photo] = state.photos.splice(index, 1);
  state.photos.splice(targetIndex, 0, photo);
  saveState();
  renderAdminGallery();
}

function addPhoto(form) {
  const formData = new FormData(form);
  const file = formData.get("image");
  const editingId = formData.get("id");

  if (editingId) {
    updatePhoto(form, formData, file);
    return;
  }

  if (!file || !file.type.startsWith("image/")) return;

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    state.photos.unshift({
      id: crypto.randomUUID(),
      title: formData.get("title").trim(),
      category: formData.get("category").trim(),
      description: formData.get("description").trim(),
      src: reader.result
    });
    saveState();
    renderAdminGallery();
    resetPhotoForm(form);
  });
  reader.readAsDataURL(file);
}

function updatePhoto(form, formData, file) {
  const photo = state.photos.find((item) => item.id === formData.get("id"));
  if (!photo) return;

  const applyUpdate = (src = photo.src) => {
    photo.title = formData.get("title").trim();
    photo.category = formData.get("category").trim();
    photo.description = formData.get("description").trim();
    photo.src = src;
    saveState();
    renderAdminGallery();
    resetPhotoForm(form);
  };

  if (file && file.type.startsWith("image/")) {
    const reader = new FileReader();
    reader.addEventListener("load", () => applyUpdate(reader.result));
    reader.readAsDataURL(file);
    return;
  }

  applyUpdate();
}

function editPhoto(id) {
  const photo = state.photos.find((item) => item.id === id);
  const form = document.querySelector("#photo-form");
  if (!photo || !form) return;

  form.elements.image.value = "";
  form.elements.id.value = photo.id;
  updateFileLabel(form);
  form.elements.title.value = photo.title;
  form.elements.category.value = photo.category;
  form.elements.description.value = photo.description || "";
  form.elements.image.required = false;
  document.querySelector("#photo-submit").textContent = "Enregistrer les modifications";
  document.querySelector("#cancel-edit").hidden = false;
  form.scrollIntoView({ block: "start" });
}

function resetPhotoForm(form) {
  form.reset();
  form.elements.id.value = "";
  form.elements.image.required = true;
  updateFileLabel(form);
  document.querySelector("#photo-submit").textContent = "Ajouter la photo";
  document.querySelector("#cancel-edit").hidden = true;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function setupNavigation() {
  const menuButton = document.querySelector(".menu-button");
  const nav = document.querySelector("#main-nav");
  if (!menuButton || !nav) return;

  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  function closeMenu() {
    nav.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
  }
  nav.addEventListener("click", closeMenu);
  document.addEventListener("click", event => {
    if (!event.target.closest(".site-header")) closeMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      closeMenu();
      menuButton.focus();
    }
  });
  matchMedia("(max-width: 760px)").addEventListener("change", closeMenu);
}

function setupQuoteForm() {
  const quoteForm = document.querySelector("#quote-form");
  if (!quoteForm) return;

  quoteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(quoteForm);
    const subject = encodeURIComponent("Demande de devis piscine");
    const body = encodeURIComponent(
      `Nom: ${formData.get("name")}\nEmail: ${formData.get("email")}\nTéléphone: ${formData.get("phone")}\n\nDemande:\n${formData.get("message")}`
    );
    window.location.href = `mailto:${state.content.email}?subject=${subject}&body=${body}`;
    document.querySelector("#form-status").textContent = "Votre logiciel de messagerie va s'ouvrir avec la demande préremplie.";
    quoteForm.reset();
  });
}

function updateFileLabel(form) {
  const name = document.querySelector("#filename");
  name.textContent = form.elements.image.files[0]?.name ||
    (form.elements.id.value ? name.dataset.keep : name.dataset.empty);
}

function setupAdmin() {
  const demoEntry = document.querySelector("#demo-entry");
  const adminPanel = document.querySelector("#admin-panel");
  if (!demoEntry || !adminPanel) return;

  demoEntry.addEventListener("submit", (event) => {
    event.preventDefault();
    demoEntry.hidden = true;
    adminPanel.hidden = false;
    renderAdminGallery();
    adminPanel.querySelector("input[name='title']")?.focus();
  });

  const form = document.querySelector("#photo-form");
  form.elements.image.addEventListener("change", () => updateFileLabel(form));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    addPhoto(event.currentTarget);
  });

  document.querySelector("#admin-gallery").addEventListener("click", (event) => {
    const deleteButton = event.target.closest("[data-delete]");
    const moveButton = event.target.closest("[data-move]");
    const editButton = event.target.closest("[data-edit]");

    if (deleteButton) {
      if (form.elements.id.value === deleteButton.dataset.delete) resetPhotoForm(form);
      state.photos = state.photos.filter((photo) => photo.id !== deleteButton.dataset.delete);
      saveState();
      renderAdminGallery();
      return;
    }

    if (moveButton) {
      movePhoto(moveButton.dataset.id, moveButton.dataset.move);
      return;
    }

    if (editButton) {
      editPhoto(editButton.dataset.edit);
    }
  });

  document.querySelector("#cancel-edit").addEventListener("click", () => {
    resetPhotoForm(document.querySelector("#photo-form"));
  });

  document.querySelector("#reset-gallery").addEventListener("click", () => {
    if (!confirm("Réinitialiser uniquement les photos de la galerie ?")) return;
    state.photos = cloneDefaults().photos;
    resetPhotoForm(form);
    saveState();
    renderAdminGallery();
  });
}

function init() {
  applyContent();
  setupNavigation();
  setupQuoteForm();
  setupAdmin();
  renderGallery("#full-gallery", state.photos);
  renderFeaturedCarousel(state.photos);
  setupMobileGalleryToggle();
}

init();

// Copyright © 2026 RZU Informatique.
