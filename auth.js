import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Keep your current Supabase URL and public key here.
const SUPABASE_URL = "https://mjuwhqgbvisaxnxptwuy.supabase.co";
const SUPABASE_KEY = "sb_publishable_h1ysiC5rnoDo-v9P4A7DPA_ofHuOhqg";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const authPage = document.getElementById("authPage");
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const authMessage = document.getElementById("authMessage");
const logoutButton = document.getElementById("logoutButton");

let currentUser = null;
let scriptLoaded = false;
let saveTimer = null;

function showMessage(message) {
  authMessage.textContent = message;
}

function showMode(mode) {
  document.getElementById("registerBox").hidden = mode !== "register";
  document.getElementById("loginBox").hidden = mode !== "login";
  showMessage("");
}

document.getElementById("showLogin").addEventListener("click", () => {
  showMode("login");
});

document.getElementById("showRegister").addEventListener("click", () => {
  showMode("register");
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value;

  if (password.length < 8) {
    showMessage("Your password must contain at least 8 characters.");
    return;
  }

  showMessage("Creating your account...");

  const { data, error } = await supabase.auth.signUp({
    email,
    password
  });

  if (error) {
    showMessage(error.message);
    return;
  }

  if (data.session) {
    await activateUser(data.session.user);
  } else {
    showMessage(
      "Account created! Check your email and confirm your address before signing in."
    );
  }
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  showMessage("Signing in...");

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    showMessage("Unable to sign in. Please check your email and password.");
    return;
  }

  await activateUser(data.user);
});

async function activateUser(user) {
  currentUser = user;

  showMessage("Loading your information...");

  const cacheKey = `nutribaby_data_${user.id}`;

  const { data, error } = await supabase
    .from("nutribaby_user_data")
    .select("data")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    showMessage(
      "Your data could not be loaded. Please check the table and its permissions in Supabase."
    );
    return;
  }

  let savedData = data?.data || null;

  if (!savedData) {
    try {
      savedData = JSON.parse(localStorage.getItem(cacheKey) || "null");
    } catch {
      savedData = null;
    }
  }

  if (savedData) {
    localStorage.setItem("nutribaby_data", JSON.stringify(savedData));
  } else {
    localStorage.removeItem("nutribaby_data");
  }

  // Save an independent copy for each account and synchronize it with Supabase.
  window.nutriBabySync = (newData) => {
    if (!currentUser) return;

    try {
      const serialized = JSON.stringify(newData);

      localStorage.setItem(cacheKey, serialized);

      clearTimeout(saveTimer);

      saveTimer = setTimeout(() => {
        syncData(newData);
      }, 700);
    } catch (error) {
      console.error("Error saving data:", error);
    }
  };

  // Upload locally stored data if it is not yet available in Supabase.
  if (!data && savedData) {
    await syncData(savedData);
  }

  if (!scriptLoaded) {
    const script = document.createElement("script");
    script.src = "script.js?v=10";

    script.onload = () => {
      scriptLoaded = true;

      const hasProfile = Boolean(savedData?.babyProfile);
      showApp(hasProfile ? "homePage" : "registrationPage");
    };

    script.onerror = () => {
      showMessage("NutriBaby could not be loaded. Please check script.js.");
    };

    document.body.appendChild(script);
  } else {
    showApp(savedData?.babyProfile ? "homePage" : "registrationPage");
  }
}

async function syncData(data) {
  if (!currentUser) return;

  const { error } = await supabase
    .from("nutribaby_user_data")
    .upsert({
      user_id: currentUser.id,
      data,
      updated_at: new Date().toISOString()
    });

  if (error) {
    console.error("Error synchronizing with Supabase:", error);
  }
}

function showApp(pageId) {
  authPage.classList.remove("active");

  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  const page = document.getElementById(pageId);

  if (page) {
    page.classList.add("active");
  }

  logoutButton.hidden = false;

  const backHome = document.getElementById("backHome");

  backHome.hidden =
    pageId === "registrationPage" || pageId === "homePage";

  showMessage("");
}

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  const { error } = await supabase.auth.signOut();

  if (error) {
    logoutButton.disabled = false;
    showMessage("Unable to sign out.");
    return;
  }

  currentUser = null;
  window.nutriBabySync = null;

  localStorage.removeItem("nutribaby_data");

  window.location.reload();
});

async function startNutriBaby() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    showMessage("Unable to check your session.");
    return;
  }

  if (data.session) {
    await activateUser(data.session.user);
  } else {
    showMode("register");
    authPage.classList.add("active");
  }
}

startNutriBaby();