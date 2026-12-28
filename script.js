// NAVEGACIÓN ENTRE SECCIONES

const pages = document.querySelectorAll(".page");
const backHome = document.getElementById("backHome");

function showPage(pageId) {
  pages.forEach(page => {
    page.classList.remove("active");
  });

  const selectedPage = document.getElementById(pageId);

  if (selectedPage) {
    selectedPage.classList.add("active");
  }

  backHome.hidden = pageId === "home";

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

backHome.addEventListener("click", () => {
  showPage("home");
});


// PERFIL DEL BEBÉ

const profileForm = document.getElementById("profileForm");
const profileResult = document.getElementById("profileResult");

profileForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("babyName").value.trim();
  const birthDate = document.getElementById("birthDate").value;
  const allergies = document.getElementById("allergies").value.trim();
  const feedingInfo = document.getElementById("feedingInfo").value.trim();

  if (!name || !birthDate) {
    profileResult.textContent =
      "Completa el nombre y la fecha de nacimiento.";
    return;
  }

  const date = new Date(birthDate + "T00:00:00");

  if (Number.isNaN(date.getTime()) || date > new Date()) {
    profileResult.textContent =
      "Comprueba la fecha de nacimiento.";
    return;
  }

  let months =
    (new Date().getFullYear() - date.getFullYear()) * 12 +
    (new Date().getMonth() - date.getMonth());

  if (new Date().getDate() < date.getDate()) {
    months--;
  }

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;

  let ageText = years > 0
    ? `${years} año(s) y ${remainingMonths} mes(es)`
    : `${months} mes(es)`;

  profileResult.textContent =
    `Perfil de prueba creado 🍼\n` +
    `Nombre: ${name}\n` +
    `Edad calculada: ${ageText}\n` +
    `Alergias: ${allergies || "No especificadas"}\n` +
    `Alimentación: ${feedingInfo || "Sin información adicional"}`;
});


// BUSCADOR DEL RECETARIO

const recipeSearch = document.getElementById("recipeSearch");

recipeSearch.addEventListener("input", function() {
  const search = this.value.toLowerCase();

  document.querySelectorAll(".recipe-card").forEach(card => {
    const content = card.textContent.toLowerCase();
    card.hidden = !content.includes(search);
  });
});


// FAVORITOS

const favorites = [];

function renderFavorites() {
  const favoriteList = document.getElementById("favoriteList");

  favoriteList.replaceChildren();

  if (favorites.length === 0) {
    favoriteList.textContent = "Todavía no tienes favoritos.";
    return;
  }

  favorites.forEach(item => {
    const entry = document.createElement("p");
    entry.textContent = "⭐ " + item;
    favoriteList.appendChild(entry);
  });
}

document.querySelectorAll(".favorite-button").forEach(button => {
  button.addEventListener("click", function() {
    const name = this.dataset.favorite;
    const index = favorites.indexOf(name);

    if (index === -1) {
      favorites.push(name);
      this.textContent = "★ Guardado";
    } else {
      favorites.splice(index, 1);
      this.textContent = "☆ Guardar";
    }

    renderFavorites();
  });
});


// DIARIO ALIMENTARIO

const trackingForm = document.getElementById("trackingForm");
const trackingList = document.getElementById("trackingList");

const trackingEntries = [];

function renderTracking() {
  trackingList.replaceChildren();

  if (trackingEntries.length === 0) {
    trackingList.textContent = "Todavía no hay registros.";
    return;
  }

  trackingEntries.forEach(entry => {
    const card = document.createElement("div");
    card.className = "tracking-entry";

    const title = document.createElement("h3");
    title.textContent = "🍽️ " + entry.food;

    const date = document.createElement("p");
    date.textContent = "Fecha: " + entry.date;

    const observation = document.createElement("p");
    observation.textContent =
      "Observación: " + (entry.observation || "Sin observaciones");

    card.append(title, date, observation);
    trackingList.appendChild(card);
  });
}

trackingForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const food = document.getElementById("foodName").value.trim();
  const date = document.getElementById("foodDate").value;
  const observation = document.getElementById("foodObservation").value.trim();

  if (!food || !date) {
    return;
  }

  trackingEntries.push({
    food,
    date,
    observation
  });

  renderTracking();
  trackingForm.reset();
});


// FECHA MÁXIMA DEL REGISTRO

const today = new Date().toLocaleDateString("en-CA");

document.getElementById("birthDate").max = today;
document.getElementById("foodDate").max = today;


// INICIO

showPage("home");