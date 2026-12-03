// Body of the "Rezumatul zilei" Code node: yesterday's requests from the sheet → one morning message.

function summarize(rows, now = new Date()) {
  const day = new Date(now.getTime() - 864e5).toLocaleDateString("en-CA", { timeZone: "Europe/Chisinau" });
  const yesterday = rows.filter((r) => String(r["Primită"] ?? "").slice(0, 10) === day);
  if (!yesterday.length) return `Ieri (${day}) nu a venit nicio cerere.`;

  const bySvc = {};
  for (const r of yesterday) bySvc[r["Ce vrea"]] = (bySvc[r["Ce vrea"]] ?? 0) + 1;
  const lines = Object.entries(bySvc).sort((a, b) => b[1] - a[1]).map(([s, n]) => `• ${s}: ${n}`);
  const open = yesterday.filter((r) => r["Stare"] === "nouă");
  const waiting = open.length ? "\n" + open.map((r) => `– ${r["Nume"]}, ${r["Telefon"]}`).join("\n") : "";
  return `Ieri (${day}): ${yesterday.length} cereri\n${lines.join("\n")}\n\nNesunate încă: ${open.length}${waiting}`;
}

if (typeof $input !== "undefined") {
  // eslint-disable-next-line no-undef
  return [{ json: { text: summarize($input.all().map((i) => i.json)) } }];
}

module.exports = { summarize };
