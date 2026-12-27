const babyForm = document.getElementById("babyForm");
const babyResult = document.getElementById("babyResult");
const birthDateInput = document.getElementById("birthDate");

const registration = document.getElementById("registration");
const mainMenu = document.getElementById("mainMenu");

// Evitar fechas futuras
const today = new Date().toISOString().split("T")[0];
birthDateInput.max = today;

babyForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("babyName").value.trim();
  const birthDate = new Date(
    birthDateInput.value + "T00:00:00"
  );

  const allergies =
    document.getElementById("allergies").value.trim() ||
    "No especificadas";

  const feedingInfo =
    document.getElementById("feedingInfo").value.trim() ||
    "Sin información adicional";

  if (!name || !birthDateInput.value || birthDate > new Date()) {
    babyResult.textContent =
      "Revisa el nombre y la fecha de nacimiento.";
    return;
  }

  const now = new Date();

  let months =
    (now.getFullYear() - birthDate.getFullYear()) * 12 +
    (now.getMonth() - birthDate.getMonth());

  if (now.getDate() < birthDate.getDate()) {
    months--;
  }

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;

  let ageText;

  if (years > 0) {
    ageText = years + " año(s) y " +
      remainingMonths + " mes(es)";
  } else {
    ageText = months + " mes(es)";
  }

  babyResult.textContent =
    "¡Registro de prueba completado! 🍼\n" +
    "Nombre: " + name + "\n" +
    "Edad calculada: " + ageText + "\n" +
    "Alergias: " + allergies + "\n" +
    "Alimentación: " + feedingInfo;

  registration.hidden = true;
  mainMenu.hidden = false;
});