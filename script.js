"use strict";

// ======================================
// NUTRIBABY - SCRIPT PRINCIPAL
// ======================================

// ELEMENTOS PRINCIPALES
const profileForm = document.getElementById("profileForm");
const backHome = document.getElementById("backHome");

let babyProfile = null;
let editingProfile = false;
let favorites = [];
let trackingEntries = [];
let availableIngredients = [];

// ======================================
// ALMACENAMIENTO PERMANENTE
// ======================================

const STORAGE_KEY = "nutribaby_data";

function saveData() {
  const data = {
    babyProfile,
    favorites,
    trackingEntries,
    availableIngredients
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("No se pudieron guardar los datos:", error);
    alert("No se pudieron guardar los datos en este navegador.");
  }
}

function loadData() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) return;

    const data = JSON.parse(savedData);

    babyProfile = data.babyProfile || null;
    favorites = Array.isArray(data.favorites) ? data.favorites : [];
    trackingEntries = Array.isArray(data.trackingEntries)
      ? data.trackingEntries
      : [];
    availableIngredients = Array.isArray(data.availableIngredients)
      ? data.availableIngredients
      : [];

    if (babyProfile) {
      document.getElementById("welcomeMessage").textContent =
        `¡Hola! Bienvenido/a con ${babyProfile.name} 💗`;
    }

  } catch (error) {
    console.error("Error al recuperar los datos:", error);
  }
}

loadData();


// ======================================
// FUENTES EDUCATIVAS
// ======================================

const sources = {
  ins: {
    name: "Instituto Nacional de Salud del Perú",
    url: "https://alimentacionsaludable.ins.gob.pe/ninos-y-ninas/alimentacion-complementaria"
  },
  preparations: {
    name: "INS: preparaciones para niños de 6 a 23 meses",
    url: "https://alimentacionsaludable.ins.gob.pe/ninos-y-ninas/alimentacion-complementaria/preparaciones-para-ninos-de-6-23-meses"
  },
  minsa: {
    name: "MINSA: Guías alimentarias para menores de 2 años",
    url: "https://www.gob.pe/institucion/minsa/informes-publicaciones/3149408-guias-alimentarias-para-ninas-y-ninos-menores-de-2-anos-de-edad"
  }
};


// ======================================
// FICHAS EDUCATIVAS
// ======================================

const educationalCards = [
  {
    id: "guide-1",
    name: "Consistencia espesa",
    emoji: "🥣",
    texture: "papillas",
    description:
      "El INS describe el uso de preparaciones espesas, como papillas y purés, al comenzar la alimentación complementaria.",
    recommendation:
      "La consistencia debe adaptarse al desarrollo y las habilidades del niño. Evitar convertir las preparaciones en líquidos demasiado aguados.",
    source: "ins"
  },
  {
    id: "guide-2",
    name: "Texturas machacadas",
    emoji: "🥑",
    texture: "machacados",
    description:
      "La guía del INS explica que la consistencia puede avanzar gradualmente hacia alimentos aplastados y desmenuzados.",
    recommendation:
      "La progresión de textura debe considerar las habilidades del niño y las recomendaciones de su profesional de salud.",
    source: "ins"
  },
  {
    id: "guide-3",
    name: "Alimentación variada",
    emoji: "🥕",
    texture: "blandos",
    description:
      "Las guías alimentarias del Perú promueven una alimentación complementaria variada y adaptada al desarrollo.",
    recommendation:
      "La textura y la presentación deben adecuarse a las habilidades de alimentación. Evitar alimentos con riesgo de atragantamiento.",
    source: "minsa"
  }
];


// Catálogo pendiente de revisión profesional.
// No se presentan recetas como clínicamente aprobadas.
const recipes = [];


// ======================================
// TEXTURAS Y FECHA
// ======================================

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


// ======================================
// NAVEGACIÓN
// ======================================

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

  if (pageId === "profilePage") {
    renderProfile();
  }

  if (pageId === "trackingPage") {
    renderTracking();
  }

  if (pageId === "favoritesPage") {
    renderFavorites();
  }
}


// ======================================
// EDAD
// ======================================

function calculateAge(dateString) {
  const birth = new Date(dateString + "T00:00:00");
  const now = new Date();

  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();

  if (now.getDate() < birth.getDate()) {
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


// ======================================
// NORMALIZACIÓN Y SEGURIDAD
// ======================================

function normalizeText(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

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


// ======================================
// ALERGIAS
// ======================================

function getAllergies() {
  if (!babyProfile) return null;

  const original = babyProfile.allergies.trim();
  const text = normalizeText(original);

  if (
    !text ||
    text === "no especificadas" ||
    text === "no especificadas aun" ||
    text === "no se conocen" ||
    text === "desconocidas"
  ) {
    return null;
  }

  if (
    text === "ninguna" ||
    text === "ninguna conocida" ||
    text === "no"
  ) {
    return [];
  }

  return original
    .split(/[,;\n]+/)
    .map(item => normalizeText(item))
    .filter(Boolean);
}


// Equivalencias básicas.
// No sustituyen una evaluación médica ni garantizan
// la detección de todos los alérgenos y derivados.

const allergenAliases = {
  leche: ["leche", "lacteos", "caseina", "suero de leche"],
  huevo: ["huevo", "clara", "yema"],
  mani: ["mani", "cacahuate", "cacahuetes"],
  pescado: ["pescado"],
  soja: ["soja", "soya"],
  trigo: ["trigo", "gluten"],
  frutos_secos: [
    "frutos secos",
    "nueces",
    "almendras",
    "avellanas",
    "castanas"
  ]
};

function expandAllergen(allergen) {
  const normalized = normalizeText(allergen);
  const result = [normalized];

  Object.entries(allergenAliases).forEach(([key, values]) => {
    if (values.includes(normalized) || normalized === key) {
      result.push(key, ...values);
    }
  });

  return result;
}

function hasRegisteredAllergen(recipe) {
  const allergies = getAllergies();

  if (allergies === null) return true;

  const recipeTerms = [
    ...(recipe.allergens || []),
    ...(recipe.ingredients || [])
  ].map(normalizeText);

  return allergies.some(allergy => {
    const equivalents = expandAllergen(allergy);

    return recipeTerms.some(term =>
      equivalents.some(alias =>
        term === alias ||
        term.includes(alias) ||
        alias.includes(term)
      )
    );
  });
}


// ======================================
// REGISTRO DEL PERFIL
// ======================================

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

  if (
    Number.isNaN(parsedDate.getTime()) ||
    birthDate > todayString
  ) {
    alert("Introduce una fecha de nacimiento válida.");
    return;
  }

  babyProfile = {
    name: name,
    birthDate: birthDate,
    allergies: allergies || "No especificadas",
    texture: texture,
    feedingInfo: feedingInfo || "Sin información adicional"
  };

  saveData();

  document.getElementById("welcomeMessage").textContent =
    `¡Hola! Bienvenido/a con ${name} 💗`;

  renderProfile();
  renderRecipes();

  if (editingProfile) {
    editingProfile = false;

    document.getElementById("formTitle").textContent =
      "Perfil del bebé 💗";

    document.getElementById("profileSubmitButton").textContent =
      "Registrar bebé ♡";

    alert("¡Perfil actualizado correctamente! 💗");

    showPage("profilePage");
  } else {
    alert("¡Perfil registrado correctamente! 🍼");

    showPage("homePage");
  }
});


// ======================================
// MOSTRAR PERFIL
// ======================================

function renderProfile() {
  const savedProfile = document.getElementById("savedProfile");

  if (!babyProfile) {
    savedProfile.textContent = "No hay un perfil registrado.";
    return;
  }

  savedProfile.innerHTML = `
    <h3>🧸 ${escapeHTML(babyProfile.name)}</h3>
    <p><strong>Fecha de nacimiento:</strong> ${escapeHTML(babyProfile.birthDate)}</p>
    <p><strong>Edad calculada:</strong> ${escapeHTML(calculateAge(babyProfile.birthDate))}</p>
    <p><strong>Alergias declaradas:</strong> ${escapeHTML(babyProfile.allergies)}</p>
    <p><strong>Textura registrada:</strong> ${escapeHTML(textureNames[babyProfile.texture] || "No especificada")}</p>
    <p><strong>Información adicional:</strong> ${escapeHTML(babyProfile.feedingInfo)}</p>
    <p><small>Los datos de alergias son declarados por el cuidador y no constituyen una evaluación médica.</small></p>
  `;
}


// ======================================
// EDITAR PERFIL
// ======================================

document.getElementById("editProfileButton").addEventListener("click", function() {
  if (!babyProfile) return;

  editingProfile = true;

  document.getElementById("babyName").value = babyProfile.name;
  document.getElementById("birthDate").value = babyProfile.birthDate;

  document.getElementById("allergies").value =
    babyProfile.allergies === "No especificadas"
      ? ""
      : babyProfile.allergies;

  document.getElementById("feedingTexture").value =
    babyProfile.texture || "";

  document.getElementById("feedingInfo").value =
    babyProfile.feedingInfo === "Sin información adicional"
      ? ""
      : babyProfile.feedingInfo;

  document.getElementById("formTitle").textContent =
    "Editar perfil ✏️";

  document.getElementById("profileSubmitButton").textContent =
    "Guardar cambios ♡";

  showPage("registrationPage");
});


// ======================================
// MENÚ PRINCIPAL
// ======================================

document.querySelectorAll(".menu-card").forEach(button => {
  button.addEventListener("click", function() {
    showPage(this.dataset.page);
  });
});

backHome.addEventListener("click", function() {
  showPage("homePage");
});


// ======================================
// INGREDIENTES DISPONIBLES
// ======================================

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

  saveData();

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


// ======================================
// MOTOR DE RECOMENDACIONES
// ======================================

function hasAllIngredients(recipe) {
  const available = availableIngredients.map(normalizeText);

  return recipe.ingredients.every(ingredient =>
    available.includes(normalizeText(ingredient))
  );
}

function getEligibleRecipes() {
  if (!babyProfile || !babyProfile.texture) return [];

  if (getAllergies() === null) return [];

  return recipes.filter(recipe => {
    if (recipe.approvalStatus !== "approved") return false;
    if (recipe.texture !== babyProfile.texture) return false;
    if (!hasAllIngredients(recipe)) return false;
    if (hasRegisteredAllergen(recipe)) return false;

    return true;
  });
}


// ======================================
// BUSCADOR Y FICHAS EDUCATIVAS
// ======================================

document.getElementById("recipeSearch").addEventListener("input", renderRecipes);

function renderRecipes() {
  const results = document.getElementById("recipeResults");
  const info = document.getElementById("recipeFilterInfo");

  const search = normalizeText(
    document.getElementById("recipeSearch").value
  );

  results.innerHTML = "";

  if (!babyProfile || !babyProfile.texture) {
    info.textContent = "Completa el perfil para consultar las fichas.";
    results.textContent = "Todavía no hay una textura registrada.";
    return;
  }

  info.textContent =
    `Textura registrada: ${textureNames[babyProfile.texture] || "No especificada"}. ` +
    `Ingredientes disponibles: ${availableIngredients.length}.`;

  const guides = educationalCards.filter(card => {
    const searchable = normalizeText(
      card.name + " " +
      card.description + " " +
      card.recommendation
    );

    return (
      card.texture === babyProfile.texture &&
      searchable.includes(search)
    );
  });

  guides.forEach(card => {
    const source = sources[card.source];

    const article = document.createElement("article");
    article.className = "recipe-card";

    const emoji = document.createElement("div");
    emoji.className = "recipe-emoji";
    emoji.textContent = card.emoji;

    const title = document.createElement("h3");
    title.textContent = card.name;

    const description = document.createElement("p");
    description.textContent = card.description;

    const recommendation = document.createElement("p");
    recommendation.textContent = card.recommendation;

    const sourceLink = document.createElement("a");
    sourceLink.href = source.url;
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = "Consultar fuente oficial ↗";

    const status = document.createElement("p");
    status.textContent =
      "Ficha educativa informativa; no es una receta aprobada.";

    article.append(
      emoji,
      title,
      description,
      recommendation,
      sourceLink,
      status
    );

    results.appendChild(article);
  });

  // Recetas completas, si se incorporan fichas revisadas.
  if (availableIngredients.length > 0 && getAllergies() !== null) {
    const eligible = getEligibleRecipes().filter(recipe => {
      const searchable = normalizeText(
        recipe.name + " " +
        recipe.description + " " +
        recipe.ingredients.join(" ")
      );

      return searchable.includes(search);
    });

    eligible.forEach(recipe => {
      const card = document.createElement("article");
      card.className = "recipe-card";

      const title = document.createElement("h3");
      title.textContent = recipe.emoji + " " + recipe.name;

      const description = document.createElement("p");
      description.textContent = recipe.description;

      const detailButton = document.createElement("button");
      detailButton.type = "button";
      detailButton.className = "detail-button";
      detailButton.textContent = "Ver preparación";

      detailButton.addEventListener("click", () => {
        showRecipeDetail(recipe);
      });

      const favoriteButton = document.createElement("button");
      favoriteButton.type = "button";
      favoriteButton.className = "favorite-button";

      favoriteButton.textContent = favorites.includes(recipe.id)
        ? "♥ En favoritos"
        : "♡ Añadir a favoritos";

      favoriteButton.addEventListener("click", () => {
        toggleFavorite(recipe);
      });

      card.append(title, description, detailButton, favoriteButton);
      results.appendChild(card);
    });
  }

  if (getAllergies() === null) {
    const warning = document.createElement("p");

    warning.textContent =
      "Para habilitar el filtro de recetas, completa el apartado de alergias. Si no conoces ninguna, indícalo expresamente.";

    results.appendChild(warning);
  }

  if (availableIngredients.length === 0) {
    const message = document.createElement("p");

    message.textContent =
      "Agrega los ingredientes que tienes en casa para buscar coincidencias.";

    results.appendChild(message);
  }

  if (recipes.length === 0) {
    const message = document.createElement("p");

    message.textContent =
      "El catálogo de recetas completas está en preparación. Por ahora puedes consultar las fichas educativas y sus fuentes oficiales.";

    results.appendChild(message);
  }
}


// ======================================
// DETALLE DE RECETA
// ======================================

function showRecipeDetail(recipe) {
  const detail = document.getElementById("recipeDetail");

  detail.hidden = false;

  detail.innerHTML = `
    <h3>${escapeHTML(recipe.emoji)} ${escapeHTML(recipe.name)}</h3>
    <p>${escapeHTML(recipe.description)}</p>
    <p><strong>Textura:</strong> ${escapeHTML(textureNames[recipe.texture] || "No especificada")}</p>
    <p><strong>Ingredientes:</strong> ${(recipe.ingredients || []).map(escapeHTML).join(", ")}</p>
    <p><strong>Preparación:</strong> ${(recipe.instructions || []).map(escapeHTML).join("<br>")}</p>
    <p><strong>Alérgenos declarados:</strong> ${(recipe.allergens || []).map(escapeHTML).join(", ") || "No indicados"}</p>
    <p><strong>Información nutricional:</strong> ${escapeHTML(recipe.nutrition || "No disponible")}</p>
    <p><strong>Fuente:</strong> ${escapeHTML(recipe.sourceName || "Pendiente")}</p>
    <p><strong>Estado:</strong> Ficha pendiente de revisión profesional.</p>
    <button type="button" id="closeRecipeDetail" class="secondary-button">Cerrar ficha</button>
  `;

  document.getElementById("closeRecipeDetail").addEventListener("click", function() {
    detail.hidden = true;
    detail.innerHTML = "";
  });

  detail.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}


// ======================================
// FAVORITOS
// ======================================

function toggleFavorite(recipe) {
  if (favorites.includes(recipe.id)) {
    favorites = favorites.filter(id => id !== recipe.id);
  } else {
    favorites.push(recipe.id);
  }

  saveData();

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
    
    const tittle = document.createElement("h3");
    tittle.textContent = recipe.emoji + " " +
    recipe.name;

    const status = document.createElement("p");
    status.textContent = "Ficha pendiente de revisión profesional.";

    card.append(tittle, status);
    favoriteList.appendChild(card);
  });
}


// ======================================
// REGISTRO ALIMENTARIO
// ======================================

document.getElementById("trackingForm").addEventListener("submit", function(event) {
  event.preventDefault();

  if (!babyProfile) {
    alert("Primero debes registrar el perfil del bebé.");
    return;
  }

  const food = document.getElementById("foodName").value.trim();
  const date = document.getElementById("foodDate").value;

  // IMPORTANTE: el ID correcto del HTML es trackingTexture.
  const texture = document.getElementById("trackingTexture").value;

  const observation =
    document.getElementById("foodObservation").value.trim();

  if (!food || !date) {
    alert("Completa el alimento y la fecha.");
    return;
  }

  if (date > todayString) {
    alert("La fecha no puede ser futura.");
    return;
  }

  trackingEntries.push({
    id: Date.now(),
    food: food,
    date: date,
    texture: texture,
    observation: observation || "Sin observaciones"
  });

  // Actualizar la textura registrada en el perfil,
  // si el cuidador seleccionó una.
  if (texture) {
    babyProfile.texture = texture;
  }

  saveData();

  this.reset();

  document.getElementById("foodDate").value =
  todayString;

  renderTracking();
  renderProfile();
  renderRecipes();

  alert("¡Registro alimentario guardado!");
});


// ======================================
// MOSTRAR REGISTROS ALIMENTARIOS
// ======================================

function renderTracking() {
  const list = document.getElementById("trackingList");

  list.innerHTML = "";

  if (trackingEntries.length === 0) {
    list.textContent = "Todavía no hay registros alimentarios.";
    return;
  }

  [...trackingEntries].reverse().forEach(entry => {
    const card = document.createElement("article");
    card.className = "info-card";

    const title = document.createElement("h3");
    title.textContent = "🍽️ " + entry.food;

    const date = document.createElement("p");
    date.textContent = "Fecha: " + entry.date;

    const texture = document.createElement("p");
    texture.textContent = "Textura: " +
      (textureNames[entry.texture] || "No especificada");
      const observation = document.createElement("p");
    observation.textContent =
      "Observaciones: " + entry.observation;

    card.append(title, date, texture, observation);
    list.appendChild(card);
  });
}


// ======================================
// INICIALIZACIÓN
// ======================================

renderProfile();
renderIngredients();
renderRecipes();
renderTracking();
renderFavorites();

// ==================================
// EXPLORADOR INTERACTIVO DE NUTRIENTES
// ==================================

const nutrientInformation = {
  carbohidratos: {
    title: "🍞 Carbohidratos",
    description: "Son una fuente de energía para el cuerpo. Se encuentran en cereales, tubérculos, frutas y legumbres."
  },

  proteinas: {
    title: "🥚 Proteínas",
    description: "Ayudan a formar y mantener los tejidos del organismo. Están presentes en huevos, pescado, carnes y legumbres."
  },

  grasas: {
    title: "🥑 Grasas",
    description: "Participan en el desarrollo del cerebro, el funcionamiento de las células y la absorción de algunas vitaminas."
  },

  hierro: {
    title: "🩸 Hierro",
    description: "Es un mineral necesario para producir hemoglobina, que ayuda a transportar oxígeno por el organismo."
  },

  calcio: {
    title: "🥛 Calcio",
    description: "Es importante para la formación y el mantenimiento de huesos y dientes."
  },

  zinc: {
    title: "🌱 Zinc",
    description: "Participa en el crecimiento, el funcionamiento del sistema inmunitario y la reparación de tejidos."
  }
};

// Seleccionar botones y espacio de información
const nutrientButtons = document.querySelectorAll("[data-nutrient]");
const nutritionDetail = document.getElementById("nutritionDetail");

// Activar los botones
nutrientButtons.forEach(button => {
  button.addEventListener("click", () => {
    const nutrient = button.dataset.nutrient;
    const information = nutrientInformation[nutrient];

    if (!information || !nutritionDetail) return;

    nutritionDetail.innerHTML = `
      <h3>${information.title}</h3>
      <p>${information.description}</p>
    `;
  });
});

console.log("NutriBaby se ha iniciado correctamente.");