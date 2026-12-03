// Body of the "Check and tidy" Code node (n8n, mode: run once for all items).
// Kept as a file so it can be tested outside n8n: `npm test`. The workflow JSON holds the same code.

const SERVICES = {
  bucatarie: { label: "Bucătărie la comandă", value: 3 },
  dulap: { label: "Dulap / dressing", value: 2 },
  hol: { label: "Mobilier pentru hol", value: 1 },
  birou: { label: "Mobilier de birou", value: 2 },
  altceva: { label: "Altceva", value: 1 },
};

function normalizePhone(raw) {
  let d = String(raw ?? "").replace(/[^\d+]/g, "");
  if (d.startsWith("00")) d = "+" + d.slice(2);
  if (/^0[67]\d{7}$/.test(d)) d = "+373" + d.slice(1); // 069000123 -> +37369000123 (Moldovan mobile)
  if (/^373\d{8}$/.test(d)) d = "+" + d;
  return /^\+\d{10,15}$/.test(d) ? d : null;
}

function check(body) {
  const name = String(body.name ?? "").trim().slice(0, 80);
  const email = String(body.email ?? "").trim().toLowerCase();
  const message = String(body.message ?? "").trim().slice(0, 1000);
  const phone = normalizePhone(body.phone);
  const service = SERVICES[body.service] ? body.service : "altceva";
  const problems = [];
  if (body.website) problems.push("spam: honeypot"); // hidden field humans never fill
  if ((message.match(/https?:\/\//g) ?? []).length > 1) problems.push("spam: links");
  if (!name) problems.push("lipsește numele");
  if (!phone) problems.push("telefon invalid");
  if (email && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(email)) problems.push("e-mail invalid");

  const urgent = /urgent|repede|azi|mâine|maine|срочно/i.test(message);
  return {
    valid: problems.length === 0,
    problems,
    name,
    phone,
    email,
    service,
    serviceLabel: SERVICES[service].label,
    message,
    // simple priority for the manager: what the job is worth and whether they're in a hurry
    priority: SERVICES[service].value + (urgent ? 1 : 0) >= 3 ? "mare" : "normală",
    source: String(body.source ?? "site").slice(0, 40),
    receivedAt: new Date().toISOString(),
  };
}

// n8n entry point: each item is one webhook call; the form fields are in json.body
if (typeof $input !== "undefined") {
  // eslint-disable-next-line no-undef
  return $input.all().map((item) => ({ json: check(item.json.body ?? item.json) }));
}

module.exports = { check, normalizePhone };
