// Relais Kota -> ntfy (à coller dans le projet Google Apps Script, à la place de l'ancien texte)
// Google transmet les demandes de la tablette à ntfy, avec votre jeton de compte ntfy.
const CANAL = "verger-louves-kota-7Hq2"; // seul canal autorisé
const JETON = "COLLEZ_ICI_VOTRE_JETON";  // commence par tk_

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.topic !== CANAL) return ContentService.createTextOutput("canal refusé");
  const q = [];
  if (p.title) q.push("title=" + encodeURIComponent(p.title));
  if (p.priority) q.push("priority=" + encodeURIComponent(p.priority));
  if (p.tags) q.push("tags=" + encodeURIComponent(p.tags));
  const r = UrlFetchApp.fetch("https://ntfy.sh/" + CANAL + (q.length ? "?" + q.join("&") : ""), {
    method: "post",
    payload: String(p.message || "").slice(0, 3000),
    contentType: "text/plain; charset=utf-8",
    headers: { Authorization: "Bearer " + JETON },
    muteHttpExceptions: true
  });
  return ContentService.createTextOutput("ntfy " + r.getResponseCode());
}
