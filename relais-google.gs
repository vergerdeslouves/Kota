// Relais Kota -> ntfy (à coller dans un projet Google Apps Script)
// Google transmet les demandes de la tablette à ntfy, qui refuse les envois directs depuis l'appli.
const CANAL = "verger-louves-kota-7Hq2"; // seul canal autorisé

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
    muteHttpExceptions: true
  });
  return ContentService.createTextOutput("ntfy " + r.getResponseCode());
}
