/* GGOAT shared votes. Runs in your own Google account and keeps one row per player in the "Votes" tab of this Sheet.
   A row holds a random player number, their champions, and the time. No names, emails or addresses. */
const TAB = 'Votes', MAX = 5000;

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(TAB);
  if (!s) { s = ss.insertSheet(TAB); s.appendRow(['Player', 'Champions', 'Updated']); s.setFrozenRows(1); }
  return s;
}
function answer_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function count_() {
  const c = {}, s = sheet_(), n = s.getLastRow() - 1;
  if (n > 0) s.getRange(2, 2, n, 1).getValues().forEach(function (r) {
    try { const p = JSON.parse(r[0]); Object.keys(p).forEach(function (a) { c[a] = c[a] || {}; c[a][p[a]] = (c[a][p[a]] || 0) + 1; }); } catch (e) {}
  });
  return c;
}
function doGet() { return answer_({ok: true, counts: count_()}); }
function doPost(e) {
  let b; try { b = JSON.parse(e.postData.contents); } catch (x) { return answer_({ok: false}); }
  const okId = /^[a-z0-9-]{16,64}$/i, okName = /^[a-z0-9-]{1,90}$/;
  if (!b || !okId.test(b.id) || !b.picks || typeof b.picks !== 'object') return answer_({ok: false});
  const picks = {};
  Object.keys(b.picks).slice(0, 300).forEach(function (a) { if (okName.test(a) && okName.test(b.picks[a])) picks[a] = b.picks[a]; });
  const lock = LockService.getScriptLock();
  try { lock.waitLock(15000); } catch (x) { return answer_({ok: false}); }
  try {
    const s = sheet_(), n = s.getLastRow() - 1, ids = n > 0 ? s.getRange(2, 1, n, 1).getValues().map(function (r) { return String(r[0]); }) : [], i = ids.indexOf(b.id);
    if (i < 0 && n >= MAX) return answer_({ok: false});
    const row = ["'" + b.id, JSON.stringify(picks), new Date()];
    if (i < 0) s.appendRow(row); else s.getRange(i + 2, 1, 1, 3).setValues([row]);
    SpreadsheetApp.flush();
    return answer_({ok: true, counts: count_()});
  } finally { lock.releaseLock(); }
}
