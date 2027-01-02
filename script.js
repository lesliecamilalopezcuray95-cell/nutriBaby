"use strict";

// ======================================
// NUTRIBABY - MAIN SCRIPT
// ======================================

// MAIN ELEMENTS
const profileForm = document.getElementById("profileForm");
const backHome = document.getElementById("backHome");

// APPLICATION DATA
let babyProfile = null;
let editingProfile = false;
let favorites = [];
let trackingEntries = [];
let availableIngredients = [];

// ======================================
// PERMANENT STORAGE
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
    const serialized = JSON.stringify(data);

    localStorage.setItem(STORAGE_KEY, serialized);

    if (typeof window.nutriBabySync === "function") {
      window.nutriBabySync(data);
    }
  } catch (error) {
    console.error("Could not save data:", error);
    alert("Data could not be saved in this browser.");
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
        `Hello! Welcome with ${babyProfile.name} 💗`;
    }
  } catch (error) {
    console.error("Error loading saved data:", error);
  }
}

loadData();

// ======================================
// EDUCATIONAL SOURCES
// ======================================

const sources = {
  ins: {
    name: "National Institute of Health of Peru",
    url: "https://alimentacionsaludable.ins.gob.pe/ninos-y-ninas/alimentacion-complementaria"
  },
  preparations: {
    name: "INS: Food preparations for children aged 6 to 23 months",
    url: "https://alimentacionsaludable.ins.gob.pe/ninos-y-ninas/alimentacion-complementaria/preparaciones-para-ninos-de-6-23-meses"
  },
  minsa: {
    name: "MINSA: Dietary guidelines for children under 2",
    url: "https://www.gob.pe/institucion/minsa/informes-publicaciones/3149408-guias-alimentarias-para-ninas-y-ninos-menores-de-2-anos-de-edad"
  }
};

// ======================================
// EDUCATIONAL CARDS
// ======================================

const educationalCards = [
  {
    id: "guide-1",
    name: "Thick consistency",
    emoji: "🥣",
    texture: "papillas",
    description:
      "The INS describes the use of thick preparations, such as purees and mashed foods, when complementary feeding begins.",
    recommendation:
      "Food consistency should be adapted to the child's development and feeding skills. Avoid making preparations excessively watery.",
    source: "ins"
  },
  {
    id: "guide-2",
    name: "Mashed textures",
    emoji: "🥑",
    texture: "machacados",
    description:
      "The INS guidelines explain that food consistency can gradually progress towards mashed and shredded foods.",
    recommendation:
      "Texture progression should consider the child's feeding skills and healthcare professional recommendations.",
    source: "ins"
  },
  {
    id: "guide-3",
    name: "Dietary variety",
    emoji: "🥕",
    texture: "blandos",
    description:
      "Peruvian dietary guidelines promote varied complementary feeding adapted to the child's development.",
    recommendation:
      "Food texture and presentation should be adapted to the child's feeding skills. Avoid foods that may pose a choking risk.",
    source: "minsa"
  }
];

// Recipe catalogue pending professional review.
const recipes = [];

// ======================================
// TEXTURES AND DATE
// ======================================

const textureNames = {
  papillas: "Purees and mashed foods",
  machacados: "Mashed textures",
  blandos: "Soft and thick textures"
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
// NAVIGATION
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
// AGE CALCULATION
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
    return `${years} year(s) and ${months} month(s)`;
  }

  return `${months} month(s)`;
}

// ======================================
// TEXT NORMALIZATION AND SECURITY
// ======================================

function normalizeText(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function escapeHTML(value) {
  const replacements = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  };

  return String(value).replace(/[&<>"']/g, character => {
    return replacements[character];
  });
}

// ======================================
// ALLERGIES
// ======================================

function getAllergies() {
  if (!babyProfile) return null;

  const original = babyProfile.allergies.trim();
  const text = normalizeText(original);

  if (
    !text ||
    text === "not specified" ||
    text === "not specified yet" ||
    text === "unknown" ||
    text === "not known" ||
    text === "not sure"
  ) {
    return null;
  }

  if (
    text === "none" ||
    text === "none known" ||
    text === "no known allergies" ||
    text === "no"
  ) {
    return [];
  }

  return original
    .split(/[,;\n]+/)
    .map(item => normalizeText(item))
    .filter(Boolean);
}

// Basic allergen equivalences.
// These do not replace medical assessment and cannot
// guarantee the detection of every allergen or derivative.

const allergenAliases = {
  milk: ["milk", "dairy", "casein", "whey"],
  egg: ["egg", "egg white", "egg yolk"],
  peanut: ["peanut", "peanuts"],
  fish: ["fish"],
  soy: ["soy", "soya", "soybean"],
  wheat: ["wheat", "gluten"],
  tree_nuts: [
    "tree nuts",
    "nuts",
    "almonds",
    "hazelnuts",
    "walnuts",
    "cashews",
    "pistachios"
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
// BABY PROFILE REGISTRATION
// ======================================

profileForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("babyName").value.trim();
  const birthDate = document.getElementById("birthDate").value;
  const allergies = document.getElementById("allergies").value.trim();
  const texture = document.getElementById("feedingTexture").value;
  const feedingInfo = document.getElementById("feedingInfo").value.trim();

  if (!name || !birthDate) {
    alert("Please enter the baby's name and date of birth.");
    return;
  }

  const parsedDate = new Date(birthDate + "T00:00:00");

  if (
    Number.isNaN(parsedDate.getTime()) ||
    birthDate > todayString
  ) {
    alert("Please enter a valid date of birth.");
    return;
  }

  babyProfile = {
    name,
    birthDate,
    allergies: allergies || "Not specified",
    texture,
    feedingInfo: feedingInfo || "No additional information"
  };

  saveData();

  document.getElementById("welcomeMessage").textContent =
    `Hello! Welcome with ${name} 💗`;

  renderProfile();
  renderRecipes();

  if (editingProfile) {
    editingProfile = false;

    document.getElementById("formTitle").textContent =
      "Baby Profile 💗";

    document.getElementById("profileSubmitButton").textContent =
      "Register baby ♡";

    alert("Profile successfully updated! 💗");

    showPage("profilePage");
  } else {
    alert("Baby profile successfully registered! 🍼");
    showPage("homePage");
  }
});

// ======================================
// DISPLAY BABY PROFILE
// ======================================

function renderProfile() {
  const savedProfile = document.getElementById("savedProfile");

  if (!babyProfile) {
    savedProfile.textContent = "No profile has been registered.";
    return;
  }

  savedProfile.innerHTML = `
    <h3>🧸 ${escapeHTML(babyProfile.name)}</h3>
    <p><strong>Date of birth:</strong> ${escapeHTML(babyProfile.birthDate)}</p>
    <p><strong>Calculated age:</strong> ${escapeHTML(calculateAge(babyProfile.birthDate))}</p>
  <p><strong>Reported allergens:</strong> ${escapeHTML(babyProfile.allergies || "Not specified")}</p>
    <p><strong>Registered texture:</strong> ${escapeHTML(textureNames[babyProfile.texture] || "Not specified")}</p>
    <p><strong>Additional information:</strong> ${escapeHTML(babyProfile.feedingInfo)}</p>
    <p><small>Allergy information is reported by the caregiver and does not constitute a medical assessment.</small></p>
  `;
}

// ======================================
// EDIT BABY PROFILE
// ======================================

document.getElementById("editProfileButton").addEventListener("click", function() {
  if (!babyProfile) return;

  editingProfile = true;

  document.getElementById("babyName").value = babyProfile.name;
  document.getElementById("birthDate").value = babyProfile.birthDate;

  document.getElementById("allergies").value =
    babyProfile.allergies === "Not specified"
      ? ""
      : babyProfile.allergies;

  document.getElementById("feedingTexture").value =
    babyProfile.texture || "";

  document.getElementById("feedingInfo").value =
    babyProfile.feedingInfo === "No additional information"
      ? ""
      : babyProfile.feedingInfo;

  document.getElementById("formTitle").textContent =
    "Edit Baby Profile ✏️";

  document.getElementById("profileSubmitButton").textContent =
    "Save changes ♡";

  showPage("registrationPage");
});

// ======================================
// MAIN MENU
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
// AVAILABLE INGREDIENTS
// ======================================

document.getElementById("ingredientForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const input = document.getElementById("ingredientInput");
  const ingredient = input.value.trim();

  if (!ingredient) {
    alert("Please enter an ingredient first.");
    return;
  }

  const exists = availableIngredients.some(item =>
    normalizeText(item) === normalizeText(ingredient)
  );

  if (exists) {
    alert("That ingredient is already on your list.");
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
    list.textContent = "You haven't added any ingredients yet.";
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
    removeButton.setAttribute("aria-label", "Remove " + ingredient);

    removeButton.addEventListener("click", function() {
      availableIngredients.splice(index, 1);

      saveData();
      renderIngredients();
      renderRecipes();
    });

    chip.append(name, removeButton);
    list.appendChild(chip);
  });
}

document.getElementById("clearIngredients").addEventListener("click", function() {
  availableIngredients = [];

  saveData();
  renderIngredients();
  renderRecipes();
});

// ======================================
// RECOMMENDATION ENGINE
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
// SEARCH AND EDUCATIONAL CARDS
// ======================================

document.getElementById("recipeSearch").addEventListener("input", renderRecipes);

function renderRecipes() {
  const results = document.getElementById("recipeResults");
  const info = document.getElementById("recipeFilterInfo");

  const search = normalizeText(
    document.getElementById("recipeSearch").value
  );

  results.innerHTML = "";

  const demoRecipes = [
  {
    id: "demo-avocado",
    name: "Creamy Avocado",
    emoji: "🥑",
    ingredients: "Avocado",
    description: "Mashed ripe avocado. Main nutrient: healthy fats."
  },
  
  {
    id: "demo-pear",
    name: "Soft Pear Puree",
    emoji: "🍐",
    ingredients: "Pear",
    description: "Cooked and mashed pear. Contains fiber and vitamin C."
  },

  {
    id: "demo-sweet-potato",
    name: "Sweet Potato Mash",
    emoji: "🍠",
    ingredients: "Sweet potato",
    description: "Thoroughly cooked and mashed sweet potato. Contains beta-carotene."
  }

];

demoRecipes
  .filter(recipe =>
    normalizeText(
      recipe.name + " " + recipe.ingredients
    ).includes(search)
  )
  .forEach(recipe => {
    const card = document.createElement("article");
    card.className = "recipe-card";

    card.innerHTML = `
      <h3>${recipe.emoji} ${recipe.name}</h3>
      <p><strong>Ingredient:</strong> ${recipe.ingredients}</p>
      <p>${recipe.description}</p>
      <p>Educational demonstration — not a professionally validated recipe.</p>
    `;

    const favoriteButton = 
    document.createElement("button");
    favoriteButton.Type = "button";
    favoriteButton.className = "favorite-button";

    favoriteButton.textContenet =
    favorites.incluides(recipe.id)
    ? "♥ Added to favorites"
  : "♡ Add to favorites";

  favoriteButton.addEvenListener ("click", () => { 
    toggleFavorite(recipe);
  });

  card.appendChild(favoriteButton);
  result.appendChild(card);
  });

  if (!babyProfile || !babyProfile.texture) {
    info.textContent = "Complete the baby profile to explore the educational cards.";
    results.textContent = "No food texture has been registered yet.";
    return;
  }

  info.textContent =
    `Registered texture: ${textureNames[babyProfile.texture] || "Not specified"}. ` +
    `Available ingredients: ${availableIngredients.length}.`;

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
    sourceLink.textContent = "View official source ↗";

    const status = document.createElement("p");
    status.textContent =
      "Educational information card; this is not an approved recipe.";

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

  // Complete recipes, if professionally reviewed entries are added.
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
      detailButton.textContent = "View preparation";

      detailButton.addEventListener("click", () => {
        showRecipeDetail(recipe);
      });

      const favoriteButton = document.createElement("button");
      favoriteButton.type = "button";
      favoriteButton.className = "favorite-button";

      favoriteButton.textContent = favorites.includes(recipe.id)
        ? "♥ Added to favorites"
        : "♡ Add to favorites";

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
      "To enable recipe filtering, complete the allergy information. If no allergies are known, state this explicitly.";

    results.appendChild(warning);
  }

  if (availableIngredients.length === 0) {
    const message = document.createElement("p");

    message.textContent =
      "Add the ingredients you have at home to search for matching options.";

    results.appendChild(message);
  }

  if (recipes.length === 0) {
    const message = document.createElement("p");

    message.textContent =
      "The complete recipe catalogue is currently being developed. For now, you can explore educational cards and their official sources.";

    results.appendChild(message);
  }
}

// ======================================
// RECIPE DETAILS
// ======================================

function showRecipeDetail(recipe) {
  const detail = document.getElementById("recipeDetail");

  detail.hidden = false;

  detail.innerHTML = `
    <h3>${escapeHTML(recipe.emoji)} ${escapeHTML(recipe.name)}</h3>
    <p>${escapeHTML(recipe.description)}</p>
    <p><strong>Texture:</strong> ${escapeHTML(textureNames[recipe.texture] || "Not specified")}</p>
    <p><strong>Ingredients:</strong> ${(recipe.ingredients || []).map(escapeHTML).join(", ")}</p>
    <p><strong>Preparation:</strong> ${(recipe.instructions || []).map(escapeHTML).join("<br>")}</p>
   <p><strong>Reported allergens:</strong> ${escapeHTML(babyProfile.allergies || "Not specified")}</p>
    <p><strong>Preparation:</strong> ${(recipe.instructions || []).map(escapeHTML).join("<br>")}</p>
    <p><strong>Reported allergens:</strong> ${(recipe.allergens || []).map(escapeHTML).join(", ") || "Not specified"}</p>
    <p><small>This recipe must be professionally reviewed before being used as feeding guidance.</small></p>
  `;

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.textContent = "Close details";
  closeButton.addEventListener("click", () => {
    detail.hidden = true;
    detail.innerHTML = "";
  });

  detail.appendChild(closeButton);
}

// ======================================
// FAVORITES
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
  const list = document.getElementById("favoritesList");

  if (!list) return;

  list.innerHTML = "";

  if (favorites.length === 0) {
    list.textContent = "You haven't added any favorites yet.";
    return;
  }

  const favoriteRecipes = recipes.filter(recipe =>
    favorites.includes(recipe.id)
  );

  if (favoriteRecipes.length === 0) {
    list.textContent =
      "Your saved favorites will appear here when professionally reviewed recipes are added to the catalogue.";
    return;
  }

  favoriteRecipes.forEach(recipe => {
    const card = document.createElement("article");
    card.className = "recipe-card";

    const title = document.createElement("h3");
    title.textContent = `${recipe.emoji} ${recipe.name}`;

    const description = document.createElement("p");
    description.textContent = recipe.description;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "Remove from favorites";

    removeButton.addEventListener("click", () => {
      favorites = favorites.filter(id => id !== recipe.id);
      saveData();
      renderFavorites();
      renderRecipes();
    });

    card.append(title, description, removeButton);
    list.appendChild(card);
  });
}

// ======================================
// FOOD TRACKING
// ======================================

const trackingForm = document.getElementById("trackingForm");

if (trackingForm) {
  trackingForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const foodName = document.getElementById("foodName").value.trim();
    const foodDate = document.getElementById("foodDate").value;
    const trackingTexture = document.getElementById("trackingTexture").value;
    const observation = document.getElementById("foodObservation").value.trim();

    if (!foodName || !foodDate) {
      alert("Please enter the food name and date.");
      return;
    }

    if (foodDate > todayString) {
      alert("Please select a valid date.");
      return;
    }

    const entry = {
      id: Date.now(),
      foodName,
      foodDate,
      texture: trackingTexture,
      observation: observation || "No additional observations"
    };

    trackingEntries.push(entry);

    saveData();
    trackingForm.reset();

    document.getElementById("foodDate").value = todayString;

    renderTracking();

    alert("Food entry successfully saved!");
  });
}

function renderTracking() {
  const list = document.getElementById("trackingList");

  if (!list) return;

  list.innerHTML = "";

  if (trackingEntries.length === 0) {
    list.textContent = "No food entries have been registered yet.";
    return;
  }

  const sortedEntries = [...trackingEntries].sort((a, b) =>
    b.foodDate.localeCompare(a.foodDate)
  );

  sortedEntries.forEach(entry => {
    const card = document.createElement("article");
    card.className = "tracking-card";

    const title = document.createElement("h3");
    title.textContent = entry.foodName;

    const date = document.createElement("p");
    date.textContent = `Date: ${entry.foodDate}`;

    const texture = document.createElement("p");
    texture.textContent =
      `Texture: ${textureNames[entry.texture] || "Not specified"}`;

    const observation = document.createElement("p");
    observation.textContent =
      `Observation: ${entry.observation}`;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete entry";

    deleteButton.addEventListener("click", () => {
      trackingEntries = trackingEntries.filter(item =>
        item.id !== entry.id
      );

      saveData();
      renderTracking();
    });

    card.append(title, date, texture, observation, deleteButton);
    list.appendChild(card);
  });
}

// ======================================
// NUTRITION EXPLORER
// ======================================

const nutrientInformation = {
  carbohidratos: {
    title: "Carbohydrates",
    description:
      "Carbohydrates are an important source of energy. They are found in foods such as cereals, potatoes, fruits and other plant-based foods."
  },

  proteinas: {
    title: "Proteins",
    description:
      "Proteins contribute to the growth and maintenance of body tissues. They are found in foods such as eggs, legumes, fish and meat."
  },

  grasas: {
    title: "Dietary fats",
    description:
      "Dietary fats provide energy and help the body absorb certain vitamins. Their sources include vegetable oils, avocado and some animal-based foods."
  },

  hierro: {
    title: "Iron",
    description:
      "Iron is essential for the production of hemoglobin, which helps transport oxygen in the blood. Sources include meat, legumes and iron-fortified foods."
  },

  calcio: {
    title: "Calcium",
    description:
      "Calcium contributes to the development and maintenance of bones and teeth. It is found in dairy products and some other foods."
  },

  zinc: {
    title: "Zinc",
    description:
      "Zinc participates in several biological processes, including growth, immune function and tissue development."
  }
};

document.querySelectorAll("[data-nutrient]").forEach(button => {
  button.addEventListener("click", function() {
    const nutrient = this.dataset.nutrient;
    const information = nutrientInformation[nutrient];
    const detail = document.getElementById("nutritionDetail");

    if (!information || !detail) return;

    detail.innerHTML = `
      <h3>${escapeHTML(information.title)}</h3>
      <p>${escapeHTML(information.description)}</p>
      <small>
        General educational information. Nutritional needs vary according
        to age, development and individual circumstances.
      </small>
    `;
  });
});

// ======================================
// EDUCATIONAL ASSISTANT
// ======================================

// This is a basic keyword-based prototype.
// It is not an AI system and does not provide medical advice.

const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

function addChatMessage(message, sender) {
  if (!chatMessages) return;

  const messageElement = document.createElement("div");
  messageElement.className =
    sender === "user" ? "user-message" : "bot-message";

  messageElement.textContent = message;

  chatMessages.appendChild(messageElement);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getAssistantResponse(message) {
  const text = normalizeText(message);

  if (
    text.includes("formula") ||
    text.includes("4-month-old") ||
    text.includes("four months")
  ) {
    return "Yes. Infant formula is an appropriate source of nutrition when needed. At 4 months, breast milk or infant formula should remain the baby's main source of nutrition. Complementary feeding is generally recommended around 6 months. Consult a pediatric healthcare professional about individual needs.";
  }

  if (
    text.includes("breastfeeding") ||
    text.includes("breast milk")
  ) {
    return "Breast milk provides important nutrients for babies. Exclusive breastfeeding is generally recommended for the first 6 months when possible.";
  }

  if (
    text.includes("honey")
  ) {
    return "Never give honey to babies younger than 12 months because of the risk of infant botulism.";
  }

  if (
    text.includes("water")
  ) {
    return "Babies under 6 months generally receive the hydration they need from breast milk or infant formula. Consult a pediatric healthcare professional about individual needs.";
  }

  if (
    text.includes("solid foods") ||
    text.includes("complementary feeding")
  ) {
    return "Complementary feeding generally begins around 6 months, when babies show signs of developmental readiness.";
  }

  if (
    text.includes("hello") ||
    text.includes("hi") ||
    text.includes("hey")
  ) {
    return "Hello! Welcome to NutriBaby. I can help you explore the app's educational sections.";
  }

  if (
    text.includes("what is nutribaby") ||
    text.includes("about nutribaby") ||
    text.includes("what can you do")
  ) {
    return "NutriBaby is an educational prototype designed to organize information about complementary feeding, food textures, nutrients and food tracking.";
  }

  if (
    text.includes("allerg") ||
    text.includes("allergy")
  ) {
    return "NutriBaby allows caregivers to record reported allergies. However, its basic ingredient matching system cannot guarantee allergen detection. Always verify food ingredients and consult a qualified healthcare professional about allergies.";
  }

  if (
    text.includes("choking") ||
    text.includes("choke")
  ) {
    return "Choking prevention is an important part of food safety. Food preparation and texture should be appropriate for the child's developmental abilities. Follow guidance from a qualified healthcare professional.";
  }

  if (
    text.includes("texture") ||
    text.includes("puree") ||
    text.includes("mashed")
  ) {
    return "Food textures can change as a child develops feeding skills. The appropriate texture should be determined according to the child's development and professional guidance.";
  }

  if (
    text.includes("iron") ||
    text.includes("calcium") ||
    text.includes("zinc") ||
    text.includes("protein") ||
    text.includes("carbohydrate") ||
    text.includes("fat")
  ) {
    return "You can explore the Nutrition section to learn about different nutrients and their general functions in the body.";
  }

  if (
    text.includes("recipe") ||
    text.includes("recipes")
  ) {
    return "The complete recipe catalogue is currently being developed and is pending professional review. You can explore the educational cards and their official sources in the Recipe Book section.";
  }

  if (
    text.includes("tracking") ||
    text.includes("record") ||
    text.includes("history")
  ) {
    return "The Food Tracking section allows you to record foods, dates, textures and observations.";
  }

  if (
    text.includes("source") ||
    text.includes("reference") ||
    text.includes("official")
  ) {
    return "NutriBaby includes educational references from Peru's National Institute of Health (INS) and Ministry of Health (MINSA). You can find their links in the educational sections.";
  }

  if (
    text.includes("doctor") ||
    text.includes("professional") ||
    text.includes("medical") ||
    text.includes("healthcare")
  ) {
    return "For individual feeding decisions, allergies, nutritional concerns or health problems, consult a qualified healthcare professional. NutriBaby is an educational prototype, not a medical service.";
  }

  if (
    text.includes("thank")
  ) {
    return "You're welcome! Thank you for exploring NutriBaby.";
  }

  return "I'm a basic educational assistant in the NutriBaby prototype. Try asking about food textures, nutrients, allergies, food tracking or the app's sections. For individual health questions, please consult a qualified healthcare professional.";
}

if (chatForm && chatInput && chatMessages) {
  chatForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const message = chatInput.value.trim();

    if (!message) return;

    addChatMessage(message, "user");

    chatInput.value = "";

    const response = getAssistantResponse(message);

    addChatMessage(response, "bot");
  });
}

// ======================================
// INITIAL APPLICATION STATE
// ======================================

if (babyProfile) {
  document.getElementById("welcomeMessage").textContent =
    `Hello! Welcome with ${babyProfile.name} 💗`;

  showPage("homePage");
} else {
  showPage("registrationPage");
}

console.log("NutriBaby application initialized successfully.");