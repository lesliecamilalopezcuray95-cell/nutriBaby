const profileForm = document.getElementById("profileForm");
const backHome = document.getElementById("backHome");

let babyProfile = null;
let editingProfile = false;
let favorites = [];
let trackingEntries = [];
let availableIngredients = [];

// CATÁLOGO DE RECETAS
// Las fichas de ejemplo están desactivadas.
// Solo se mostrarán recetas revisadas y aprobadas profesionalmente.

const recipes = [
  {
    id: "demo-1",
    name: "Ficha demostrativa de papilla",
    description: "Ejemplo de cómo se estructura una ficha.",
    emoji: "🥣",
    ingredients: ["ingrediente_demo_1", "ingrediente_demo_2"],
    allergens: [],
    texture: "papillas",
    instructions: [],
    nutrition: "Pendiente de evaluación.",
    safetyVerified: false,
    validated: false
  },
  {
    id: "demo-2",
    name: "Ficha demostrativa de textura machacada",
    description: "Ejemplo de una ficha de otra categoría.",
    emoji: "🥑",
    ingredients: ["ingrediente_demo_3", "ingrediente_demo_4"],
    allergens: [],
    texture: "machacados",
    instructions: [],
    nutrition: "Pendiente de evaluación.",
    safetyVerified: false,
    validated: false
  }
];

const textureNames = {
  papillas: "Papillas y purés",
  machacados: "Texturas machacadas",
  blandos: "Texturas blandas y espesas"
};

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

  if (pageId === "recipesPage") {
    renderIngredients();
    renderRecipes();
  }
}


// CALCULAR EDAD

function calculateAge(dateString) {
  const birth = new Date(dateString + "T00:00:00");
  const now = new Date();

  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  const days = now.getDate() - birth.getDate();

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


// NORMALIZAR TEXTO

function normalizeText(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}


// CONVERTIR ALERGIAS EN UNA LISTA

function getAllergies() {
  if (!babyProfile || !babyProfile.allergies) {
    return [];
  }

  const text = normalizeText(babyProfile.allergies);

  if (
    text.includes("no especific") ||
    text.includes("no se conocen") ||
    text === "ninguna" ||
    text === "no"
  ) {
    return [];
  }

  return babyProfile.allergies
    .split(/[,;\n]+/)
    .map(item => normalizeText(item))
    .filter(Boolean);
}


// REGISTRAR O ACTUALIZAR PERFIL

profileForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("babyName").value.trim();
  const birthDate = document.getElementById("birthDate").value;
  const allergies = document.getElementById("allergies").value.trim();
  const texture = document.getElementById("feedingTexture").value;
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
    texture,
    feedingInfo: feedingInfo || "Sin información adicional"
  };

  document.getElementById("welcomeMessage").textContent =
    `¡Hola! Bienvenido/a con ${name} 💗`;

  renderProfile();
  renderRecipes();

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
    <p><strong>Textura registrada:</strong> ${escapeHTML(textureNames[babyProfile.texture] || "No especificada")}</p>
    <p><strong>Información adicional:</strong> ${escapeHTML(babyProfile.feedingInfo)}</p>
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

  document.getElementById("feedingTexture").value = babyProfile.texture || "";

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


// INGREDIENTES DISPONIBLES

document.getElementById("ingredientForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const input = document.getElementById("ingredientInput");
  const ingredient = input.value.trim();

  if (!ingredient) {
    alert("Escribe un ingrediente primero.");
    return;
  }

  const exists = availableIngredients.some(item =>
    normalizeText(item) === normalizeText(ingredient)
  );

  if (exists) {
    alert("Ese ingrediente ya está en tu lista.");
    return;
  }

  availableIngredients.push(ingredient);

  input.value = "";

  renderIngredients();
  renderRecipes();
});


function renderIngredients() {
  const list = document.getElementById("ingredientList");

  list.innerHTML = "";

  if (availableIngredients.length === 0) {
    list.textContent = "Todavía no has agregado ingredientes.";
    return;
  }

  availableIngredients.forEach((ingredient, index) => {
    const chip = document.createElement("div");
    chip.className = "ingredient-chip";

    const name = document.createElement("span");
    name.textContent = ingredient;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "×";
    removeButton.setAttribute("aria-label", "Eliminar " + ingredient);

    removeButton.addEventListener("click", function() {
      availableIngredients.splice(index, 1);
      renderIngredients();
      renderRecipes();
    });

    chip.append(name, removeButton);
    list.appendChild(chip);
  });
}


document.getElementById("clearIngredients").addEventListener("click", function() {
  availableIngredients = [];
  renderIngredients();
  renderRecipes();
});


// COMPROBAR SI UNA RECETA CONTIENE ALÉRGENOS REGISTRADOS

function hasRegisteredAllergen(recipe) {
  const allergies = getAllergies();

  if (allergies.length === 0) {
    return false;
  }

  const recipeAllergens = (recipe.allergens || [])
    .map(normalizeText);

  return allergies.some(allergy =>
    recipeAllergens.includes(allergy)
  );
}


// COMPROBAR SI ESTÁN DISPONIBLES TODOS LOS INGREDIENTES

function hasAllIngredients(recipe) {
  const available = availableIngredients.map(normalizeText);

  return recipe.ingredients.every(ingredient =>
    available.includes(normalizeText(ingredient))
  );
}


// FILTRO GENERAL DE RECETAS

function getEligibleRecipes() {
  if (!babyProfile || !babyProfile.texture) {
    return [];
  }

  return recipes.filter(recipe => {
    // Solo fichas validadas y con seguridad revisada.
    if (!recipe.validated || !recipe.safetyVerified) {
      return false;
    }

    // Debe coincidir exactamente con la textura registrada.
    if (recipe.texture !== babyProfile.texture) {
      return false;
    }

    // Debe tener todos los ingredientes disponibles.
    if (!hasAllIngredients(recipe)) {
      return false;
    }

    // Se excluyen las alergias registradas.
    if (hasRegisteredAllergen(recipe)) {
      return false;
    }

    return true;
  });
}


// MOSTRAR RECETAS

document.getElementById("recipeSearch").addEventListener("input", renderRecipes);


function renderRecipes() {
  const results = document.getElementById("recipeResults");
  const info = document.getElementById("recipeFilterInfo");
  const search = normalizeText(document.getElementById("recipeSearch").value);

  results.innerHTML = "";

  if (!babyProfile || !babyProfile.texture) {
    info.textContent =
      "No hay una textura registrada. Completa el perfil o actualiza el registro alimentario.";
    results.textContent = "No se pueden mostrar preparaciones sin una textura registrada.";
    return;
  }

  if (availableIngredients.length === 0) {
    info.textContent = "Agrega los ingredientes que tienes en casa.";
    results.textContent = "Necesitamos conocer tus ingredientes disponibles.";
    return;
  }

  const eligibleRecipes = getEligibleRecipes();

  const filtered = eligibleRecipes.filter(recipe => {
    const searchable = normalizeText(
      recipe.name + " " +
      recipe.description + " " +
      recipe.ingredients.join(" ")
    );

    return searchable.includes(search);
  });

  info.textContent =
    `Textura registrada: ${textureNames[babyProfile.texture]}. ` +
    `Ingredientes disponibles: ${availableIngredients.length}.`;

  if (filtered.length === 0) {
    results.textContent =
      "No hay preparaciones verificadas que coincidan con todos los ingredientes, la textura y las restricciones registradas.";
    return;
  }

  filtered.forEach(recipe => {
    const card = document.createElement("article");
    card.className = "recipe-card";

    const emoji = document.createElement("div");
    emoji.className = "recipe-emoji";
    emoji.textContent = recipe.emoji;

    const title = document.createElement("h3");
    title.textContent = recipe.name;

    const description = document.createElement("p");
    description.textContent = recipe.description;

    const detailButton = document.createElement("button");
    detailButton.className = "detail-button";
    detailButton.textContent = "Ver preparación";
    detailButton.addEventListener("click", () => showRecipeDetail(recipe));

    const favoriteButton = document.createElement("button");
    favoriteButton.className = "favorite-button";

    favoriteButton.textContent = favorites.includes(recipe.id)
      ? "♥ En favoritos"
      : "♡ Añadir a favoritos";

    favoriteButton.addEventListener("click", () => toggleFavorite(recipe));

    card.append(emoji, title, description, detailButton, favoriteButton);
    results.appendChild(card);
  });
}


// FICHA INDIVIDUAL

function showRecipeDetail(recipe) {
  const detail = document.getElementById("recipeDetail");

  detail.hidden = false;

  detail.innerHTML = `
    <h3>${escapeHTML(recipe.emoji)} ${escapeHTML(recipe.name)}</h3>
    <p>${escapeHTML(recipe.description)}</p>
    <p><strong>Textura:</strong> ${escapeHTML(textureNames[recipe.texture])}</p>
    <p><strong>Ingredientes:</strong> ${recipe.ingredients.map(escapeHTML).join(", ")}</p>
    <p><strong>Preparación:</strong> ${recipe.instructions.map(escapeHTML).join("<br>")}</p>
    <p><strong>Información nutricional:</strong> ${escapeHTML(recipe.nutrition)}</p>
    <p><strong>Estado:</strong> Revisada y validada profesionalmente.</p>
    <button type="button" id="closeRecipeDetail" class="secondary-button">Cerrar ficha</button>
  `;

  document.getElementById("closeRecipeDetail").addEventListener("click", function() {
    detail.hidden = true;
    detail.innerHTML = "";
  });

  detail.scrollIntoView({ behavior: "smooth", block: "start" });
}


// FAVORITOS

function toggleFavorite(recipe) {
  if (favorites.includes(recipe.id)) {
    favorites = favorites.filter(id => id !== recipe.id);
  } else {
    favorites.push(recipe.id);
  }

  renderRecipes();
  renderFavorites();
}


function renderFavorites() {
  const favoriteList = document.getElementById("favoriteList");

  favoriteList.innerHTML = "";

  if (favorites.length === 0) {
    favoriteList.textContent = "Aún no tienes favoritos.";
    return;
  }

  favorites.forEach(id => {
    const recipe = recipes.find(item => item.id === id);

    if (!recipe) return;

    const card = document.createElement("article");
    card.className = "info-card";

    const title = document.createElement("h3");
    title.textContent = recipe.emoji + " " + recipe.name;

    const status = document.createElement("p");
    status.textContent = recipe.validated
      ? "Ficha validada"
      : "Ficha demostrativa pendiente de validación";

    card.append(title, status);
    favoriteList.appendChild(card);
  });
}


// REGISTRO ALIMENTARIO

document.getElementById("trackingForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const foodName = document.getElementById("foodName").value.trim();
  const foodDate = document.getElementById("foodDate").value;
  const texture = document.getElementById("trackingTexture").value;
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
    texture,
    observation: observation || "Sin observaciones"
  });

  // El registro más reciente puede actualizar la textura del perfil.
  if (texture && babyProfile) {
    babyProfile.texture = texture;
    renderProfile();
  }

  renderTracking();
  renderRecipes();

  this.reset();
  document.getElementById("foodDate").value = todayString;

  alert("¡Registro guardado! 💗");
});


function renderTracking() {
  const trackingList = document.getElementById("trackingList");

  trackingList.innerHTML = "";

  if (trackingEntries.length === 0) {
    trackingList.textContent = "Todavía no hay registros.";
    return;
  }

  [...trackingEntries].reverse().forEach(entry => {
    const card = document.createElement("article");
    card.className = "info-card";

    const title = document.createElement("h3");
    title.textContent = "🍓 " + entry.foodName;

    const date = document.createElement("p");
    date.textContent = "Fecha: " + entry.foodDate;

    const texture = document.createElement("p");
    texture.textContent =
      "Textura: " + (textureNames[entry.texture] || "Sin actualización");

    const observation = document.createElement("p");
    observation.textContent = "Observaciones: " + entry.observation;

    card.append(title, date, texture, observation);
    trackingList.appendChild(card);
  });
}


// INICIO

showPage("registrationPage");
renderIngredients();
renderFavorites();
renderTracking();