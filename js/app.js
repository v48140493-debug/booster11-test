// Chegirma tugash vaqti (Toshkent vaqti). Faqat shu qator o'zgartiriladi.
const DEADLINE = new Date("2026-12-31T23:59:59+05:00");

const timer = document.getElementById("timer");
const pad = (n) => String(n).padStart(2, "0");

function tick() {
  const left = Math.floor((DEADLINE - Date.now()) / 1000);
  if (left <= 0) {
    clearInterval(interval);
    timer.textContent = "Chegirma muddati tugadi";
    document.querySelectorAll("[data-sale]").forEach((el) => (el.hidden = true));
    return;
  }
  const days = Math.floor(left / 86400);
  const clock = [Math.floor((left % 86400) / 3600), Math.floor((left % 3600) / 60), left % 60].map(pad).join(":");
  timer.textContent = `Chegirma tugashiga ${days ? days + " kun " : ""}${clock}`;
}
const interval = setInterval(tick, 1000);
tick();

const form = document.getElementById("form");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");

function phoneDigits() {
  let digits = phoneInput.value.replace(/\D/g, "");
  if (digits.length > 9 && digits.startsWith("998")) digits = digits.slice(3);
  return digits.slice(0, 9);
}

function setError(id, message, input) {
  document.getElementById(id).textContent = message;
  if (input) input.setAttribute("aria-invalid", String(Boolean(message)));
  return !message;
}

phoneInput.addEventListener("input", () => {
  // Kursor o'rtada bo'lsa, tahrirlashga xalaqit bermaymiz
  if (phoneInput.selectionStart === phoneInput.value.length) {
    const d = phoneDigits();
    phoneInput.value = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" ");
  }
  setError("phoneError", "", phoneInput);
});
nameInput.addEventListener("input", () => setError("nameError", "", nameInput));
form.addEventListener("change", (e) => e.target.name === "plan" && setError("planError", ""));

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const d = phoneDigits();
  const plan = form.elements.plan.value;

  const nameOk = setError("nameError", name.length < 2 ? "Ismingizni yozing" : "", nameInput);
  const phoneOk = setError("phoneError", d.length !== 9 ? "Operator kodi bilan 9 ta raqam kiriting" : "", phoneInput);
  const planOk = setError("planError", plan ? "" : "Tariflardan birini tanlang");
  if (!nameOk) return nameInput.focus();
  if (!phoneOk) return phoneInput.focus();
  if (!planOk) return form.elements.plan[0].focus();

  const now = new Date();
  const zone = { timeZone: "Asia/Tashkent" };
  const lead = {
    Ism: name,
    TelefonRaqam: `+998 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 7)} ${d.slice(7)}`,
    Tarif: plan,
    SanaSoat: `${now.toLocaleDateString("en-GB", zone)} - ${now.toLocaleTimeString("en-GB", zone)}`,
  };
  try {
    localStorage.setItem("formData", JSON.stringify(lead));
    window.location.href = "./thankYou.html";
  } catch {
    setError("formError", "Brauzer ma’lumotni saqlashga ruxsat bermadi. Sahifani oddiy (inkognito emas) oynada oching.");
  }
});
