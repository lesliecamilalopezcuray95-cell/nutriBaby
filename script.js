const registrationPage = document.getElementById("registrationPage");
const homePage = document.getElementById("homePage");
const profileForm = document.getElementById("profileForm");
const backHome = document.getElementById("backHome");

let babyProfile = null;
let favorites = [];
let trackingEntries = [];

const today = new Date();
const todayString = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");

document.getElementById("birthDate").max = todayString;
document.getElementById("foodDate").max = todayString;
document.getElementById("foodDate").value = todayString;


// CAMBIAR DE PANTALLA

function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  const selectedPage = document.getElementById(pageId);

  if (selectedPage) {
    selectedPage.classList.add("active");
  }

  backHome.hidden = pageId === "registrationPage" || pageId === "homePage";
}


// REGISTRO INICIAL DEL BEBÉ

profileForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("babyName").value.trim();
  const birthDate = document.getElementById("birthDate").value;
  const allergies = document.getElementById("allergies").value.trim();
  const feedingInfo = document.getElementById("feedingInfo").value.trim();

  if (!name || !birthDate) {
    alert("Completa el nombre y la fecha de nacimiento.");
    return;
  }

  const parsedDate = new Date(birthDate + "T00:00:00");

  if (Number.isNaN(parsedDate.getTime()) || birthDate > todayString) {
    alert("Introduce una fecha de nacimiento válida.");
    return;
  }

  babyProfile = {
    name,
    birthDate,
    allergies: allergies || "No especificadas",
    feedingInfo: feedingInfo || "Sin información adicional"
  };

  const welcomeMessage = document.getElementById("welcomeMessage");
  welcomeMessage.textContent = `¡Hola! Bienvenido/a con ${name} 💗`;

  renderProfile();

  alert("¡Perfil registrado correctamente! 🍼");

  showPage("homePage");
});


// MOSTRAR PERFIL

function renderProfile() {
  const savedProfile = document.getElementById("savedProfile");

  if (!babyProfile) {
    savedProfile.textContent = "No hay un perfil registrado.";
    return;
  }

  savedProfile.innerHTML = `
    <h3>🧸 ${escapeHTML(babyProfile.name)}</h3>
    <p><strong>Fecha de nacimiento:</strong> ${escapeHTML(babyProfile.birthDate)}</p>
    <p><strong>Alergias:</strong> ${escapeHTML(babyProfile.allergies)}</p>
    <p><strong>Información alimentaria:</strong> ${escapeHTML(babyProfile.feedingInfo)}</p>
  `;
}


// PROTEGER TEXTO INSERTADO EN HTML

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => {
    const replacements = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return replacements[character];
  });
}


// NAVEGACIÓN DEL MENÚ

document.querySelectorAll(".menu-card").forEach(button => {
  button.addEventListener("click", function() {
    const pageId = this.dataset.page;
    showPage(pageId);
  });
});

backHome.addEventListener("click", function() {
  showPage("homePage");
});


// BUSCADOR DE RECETAS

const recipeSearch = document.getElementById("recipeSearch");

recipeSearch.addEventListener("input", function() {
  const searchText = this.value.toLowerCase();

  document.querySelectorAll(".recipe-card").forEach(card => {
    const cardText = card.textContent.toLowerCase();

    card.style.display = cardText.includes(searchText)
      ? "block"
      : "none";
  });
});


// FAVORITOS

document.querySelectorAll("[data-favorite]").forEach(button => {
  button.addEventListener("click", function() {
    const recipeName = this.dataset.favorite;

    if (favorites.includes(recipeName)) {
      favorites = favorites.filter(item => item !== recipeName);
      this.textContent = "♡ Añadir a favoritos";
    } else {
      favorites.push(recipeName);
      this.textContent = "♥ Añadido a favoritos";
    }

    renderFavorites();
  });
});

function renderFavorites() {
  const favoriteList = document.getElementById("favoriteList");

  favoriteList.innerHTML = "";

  if (favorites.length === 0) {
    favoriteList.textContent = "Aún no tienes favoritos.";
    return;
  }

  favorites.forEach(name => {
    const card = document.createElement("article");
    card.className = "info-card";

    const title = document.createElement("h3");
    title.textContent = "💗 " + name;

    card.appendChild(title);
    favoriteList.appendChild(card);
  });
}


// REGISTRO ALIMENTARIO

const trackingForm = document.getElementById("trackingForm");

trackingForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const foodName = document.getElementById("foodName").value.trim();
  const foodDate = document.getElementById("foodDate").value;
  const observation = document.getElementById("foodObservation").value.trim();

  if (!foodName || !foodDate) {
    alert("Completa el alimento y la fecha.");
    return;
  }

  if (foodDate > todayString) {
    alert("La fecha no puede ser futura.");
    return;
  }

  trackingEntries.push({
    foodName,
    foodDate,
    observation: observation || "Sin observaciones"
  });

  renderTracking();

  trackingForm.reset();
  document.getElementById("foodDate").value = todayString;
});

function renderTracking() {
  const trackingList = document.getElementById("trackingList");

  trackingList.innerHTML = "";

  if (trackingEntries.length === 0) {
    trackingList.textContent = "Todavía no hay registros.";
    return;
  }

  trackingEntries.forEach(entry => {
    const card = document.createElement("article");
    card.className = "info-card";

    const title = document.createElement("h3");
    title.textContent = "🍓 " + entry.foodName;

    const date = document.createElement("p");
    date.textContent = "Fecha: " + entry.foodDate;

    const observation = document.createElement("p");
    observation.textContent = "Observaciones: " + entry.observation;

    card.append(title, date, observation);
    trackingList.appendChild(card);
  });
}


// INICIO: SIEMPRE MOSTRAR EL REGISTRO

showPage("registrationPage");