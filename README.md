# Website requests → sheet, CRM, Telegram, e-mail (n8n)

Two n8n workflows for a furniture workshop that gets requests through its website form.

**Live demo:** [nichitaob.github.io/n8n-lead-automation](https://nichitaob.github.io/n8n-lead-automation/) (send the form and watch each node's output; the Code nodes run in your browser, nothing is sent anywhere).

![The request workflow in n8n](docs/flux-cerere.png)

## 1. New request (`workflows/cerere-noua.json`)

1. **Webhook** receives the form (`site/index.html` is a working example form).
2. **Check and tidy** (Code node): normalises Moldovan phone numbers to `+373…` whatever way they were
   typed, lower-cases the e-mail, rejects spam (hidden honeypot field, messages full of links), and gives the
   request a priority from the type of job and words like "urgent".
3. Valid request:
   - the visitor gets an immediate JSON answer for the form,
   - a row is added to **Google Sheets** (status "nouă"),
   - the contact is created or updated in **HubSpot**,
   - the manager gets a **Telegram** message, with 🔥 for high priority,
   - if the visitor left an e-mail, **Gmail** sends a short confirmation.
4. Invalid request: HTTP 422 with the list of problems, nothing is saved.

Each service node continues on error, so a Google outage doesn't stop the Telegram message.

## 2. Morning summary (`workflows/rezumat-dimineata.json`)

Monday to Saturday at 9:00: reads the sheet, counts yesterday's requests by type and sends the manager the
list of people nobody has called back yet.

![Morning summary](docs/flux-dimineata.png)

## Set up

1. In n8n: Workflows → Import from file → both JSON files.
2. Create the credentials: Google Sheets (OAuth), HubSpot (private app token), Telegram (bot token from
   @BotFather), Gmail (OAuth), and select them in the nodes.
3. Replace `PUNE_AICI_ID_TABEL` with the sheet id and `PUNE_AICI_CHAT_ID` with the manager's chat id.
   The sheet needs a tab "Cereri" with the columns Primită, Nume, Telefon, E-mail, Ce vrea, Mesaj, Prioritate,
   Sursa, Stare.
4. Activate, and point the website form at `https://<your n8n>/webhook/cerere-mobila`.

## Code

The two Code nodes are kept as files (`workflows/normalize.js`, `workflows/summary.js`) with tests:

```
npm test         # phone formats, spam, priority, morning summary
npm run sync     # copies the code into the workflow JSON after editing it
```

The validation branch was also run in n8n 2.x on a local instance: a correct request gets `{"ok": true, …}`,
a bot gets HTTP 422 with `["spam: honeypot", …]`.
