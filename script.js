const profileForm = document.getElementById("profileForm");
const backHome = document.getElementById("backHome");

let babyProfile = null;
let editingProfile = false;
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


// NAVEGACIÓN

function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  const selectedPage = document.getElementById(pageId);

  if (selectedPage) {
    selectedPage.classList.add("active");
  }

  backHome.hidden =
    pageId === "registrationPage" || pageId === "homePage";
}


// CALCULAR EDAD

function calculateAge(dateString) {
  const birth = new Date(dateString + "T00:00:00");
  const now = new Date();

  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  let days = now.getDate() - birth.getDate();

  if (days < 0) {
    months--;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  if (years > 0) {
    return `${years} año(s) y ${months} mes(es)`;
  }

  return `${months} mes(es)`;
}


// REGISTRAR O ACTUALIZAR PERFIL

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

  document.getElementById("welcomeMessage").textContent =
    `¡Hola! Bienvenido/a con ${name} 💗`;

  renderProfile();

  if (editingProfile) {
    editingProfile = false;
    document.getElementById("formTitle").textContent = "Perfil del bebé 💗";
    document.getElementById("profileSubmitButton").textContent = "Registrar bebé ♡";

    alert("¡Perfil actualizado correctamente! 💗");
    showPage("profilePage");
  } else {
    alert("¡Perfil registrado correctamente! 🍼");
    showPage("homePage");
  }
});


// MOSTRAR PERFIL

function renderProfile() {
  const savedProfile = document.getElementById("savedProfile");

  if (!babyProfile) {
    savedProfile.textContent = "No hay un perfil registrado.";
    return;
  }

  const age = calculateAge(babyProfile.birthDate);

  savedProfile.innerHTML = `
    <h3>🧸 ${escapeHTML(babyProfile.name)}</h3>
    <p><strong>Fecha de nacimiento:</strong> ${escapeHTML(babyProfile.birthDate)}</p>
    <p><strong>Edad calculada:</strong> ${escapeHTML(age)}</p>
    <p><strong>Alergias:</strong> ${escapeHTML(babyProfile.allergies)}</p>
    <p><strong>Información alimentaria:</strong> ${escapeHTML(babyProfile.feedingInfo)}</p>
  `;
}


// EDITAR PERFIL

document.getElementById("editProfileButton").addEventListener("click", function() {
  if (!babyProfile) return;

  editingProfile = true;

  document.getElementById("babyName").value = babyProfile.name;
  document.getElementById("birthDate").value = babyProfile.birthDate;
  document.getElementById("allergies").value =
    babyProfile.allergies === "No especificadas" ? "" : babyProfile.allergies;
  document.getElementById("feedingInfo").value =
    babyProfile.feedingInfo === "Sin información adicional" ? "" : babyProfile.feedingInfo;

  document.getElementById("formTitle").textContent = "Editar perfil ✏️";
  document.getElementById("profileSubmitButton").textContent = "Guardar cambios ♡";

  showPage("registrationPage");
});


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
    showPage(this.dataset.page);
  });
});

backHome.addEventListener("click", function() {
  showPage("homePage");
});


// BUSCADOR DE RECETAS

document.getElementById("recipeSearch").addEventListener("input", function() {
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

document.getElementById("trackingForm").addEventListener("submit", function(event) {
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

  this.reset();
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


// INICIO

showPage("registrationPage");