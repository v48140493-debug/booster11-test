// Google Apps Script manzili (/exec bilan tugaydi)
const SHEET_URL = "https://script.google.com/macros/s/AKfycbwLdFHA_c7xOFpW2T9sHYRh1zQXRhY5A_2awO_Y2D5No6UcfckUxe4mtcfVtezWNYDL/exec;";

const title = document.getElementById("statusTitle");
const text = document.getElementById("statusText");
const retry = document.getElementById("retry");
const next = document.getElementById("next");

function show(heading, message, failed) {
  title.textContent = heading;
  text.textContent = message;
  retry.hidden = !failed;
  next.hidden = failed;
}

async function sendFormData() {
  const raw = localStorage.getItem("formData");
  if (raw) {
    retry.disabled = true;
    try {
      const lead = JSON.parse(raw);
      const body = new FormData();
      body.append("sheetName", "Lead");
      body.append("Ism", lead.Ism);
      body.append("Telefon raqam", lead.TelefonRaqam);
      body.append("Tarif", lead.Tarif);
      body.append("Royhatdan o'tgan vaqti", lead.SanaSoat);

      const response = await fetch(SHEET_URL, { method: "POST", body });
      const answer = await response.text();
      // Apps Script xato bo'lsa ham 200 qaytarishi mumkin, shuning uchun javob ichini ham tekshiramiz
      if (!response.ok || /"(result|status)"\s*:\s*"error"|"(ok|success)"\s*:\s*false/.test(answer)) {
        throw new Error(answer.slice(0, 200));
      }
      localStorage.removeItem("formData");
    } catch (error) {
      console.error("Ariza yuborilmadi:", error);
      show("Ariza yuborilmadi", "Internetni tekshiring va qayta yuboring. Yozgan ma’lumotlaringiz saqlangan.", true);
      return;
    } finally {
      retry.disabled = false;
    }
  }
  show("Arizangiz qabul qilindi", "Menejerlarimiz siz bilan telefon orqali bog‘lanadi. Qo‘ng‘iroqni o‘tkazib yubormang.", false);
}

retry.addEventListener("click", sendFormData);
sendFormData();
