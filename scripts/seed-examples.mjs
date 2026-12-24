// Adds made-up clients, requests and leads to the local database only.
import { existsSync } from "node:fs";
import pg from "pg";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const url = process.env.DATABASE_URL ?? "";
if (!URL.canParse(url) || !["localhost", "127.0.0.1"].includes(new URL(url).hostname)) {
  console.error("Examples can only be added to a database on this computer.");
  process.exit(1);
}

const CLIENTS = [
  ["Brightwell Care Group", "Lena Park", "Operations director", "lena@brightwell.example", "Healthcare administration", 310, "Prospect"],
  ["Harborline Mutual", "Priya Nair", "VP of claims", "priya@harborline.example", "Insurance", 220, "Prospect"],
  ["Kestrel Freight", "Tom Alvarez", "Head of dispatch", "tom@kestrelfreight.example", "Logistics", 90, "Build"],
  ["Oakfield Lending", "Dana Whitfield", "COO", "dana@oakfield.example", "Lending", 140, "Audit"],
  ["Tallyform", "Sam Osei", "Head of onboarding", "sam@tallyform.example", "Software", 60, "Run"],
];
// email, title, type, status, priority, next step, due in days, received days ago
const REQUESTS = [
  ["dana@oakfield.example", "Audit kickoff", "Everyone does it differently", "Closed", "Normal", "", null, 14],
  ["tom@kestrelfreight.example", "Add late-pickup alerts to the build", "Change to a live system", "In progress", "Normal", "Send a price for the change", 6, 7],
  ["dana@oakfield.example", "Needs sample files for the audit", "Everyone does it differently", "Waiting on client", "High", "Ask Dana about the files", 5, 6],
  ["lena@brightwell.example", "Authorizations missing details", "People copy data between systems", "New", "Normal", "Reply to Lena Park", 4, 2],
  ["sam@tallyform.example", "Imports fail on the new CSV layout", "Something is broken", "In progress", "Urgent", "Send fix for testing", 0, 1],
  ["priya@harborline.example", "Claims wait two days for file setup", "Work piles up in one team", "New", "High", "Reply to Priya Nair", 1, 1],
];

// company, city, contact, role, signal, status, next step, due in days, last contact days ago
const LEADS = [
  ["Northgate Title", "Oakland", "Marcus Bell", "VP of operations", "Hiring three more people to retype closing documents", "To contact", "Send first message", 0, null],
  ["Cobalt Claims Partners", "San Jose", "Owen Hart", "Founder", "Claims reports are typed up by hand", "Replied", "Offer two call times", 4, 2],
  ["Meridian Cold Chain", "Sacramento", "Ruth Adeyemi", "COO", "Dispatch still runs on shared spreadsheets", "Contacted", "Follow up", 5, 3],
];

const db = new pg.Client({ connectionString: url });
await db.connect();
const { rows } = await db.query("select 1 from clients where email like '%.example' limit 1");
if (rows.length) {
  console.log("The example clients and requests are already there.");
} else {
  await db.query("begin");
  for (const client of CLIENTS) {
    await db.query(
      "insert into clients (company, contact_name, contact_role, email, industry, employees, stage) values ($1,$2,$3,$4,$5,$6,$7)",
      client
    );
  }
  for (const [email, title, type, status, priority, next, due, ago] of REQUESTS) {
    await db.query(
      `with r as (
         insert into requests (client_id, title, type, status, priority, next_step, due_on, received_at)
         select id, $2, $3, $4, $5, $6, (now() at time zone 'America/Los_Angeles')::date + $7::int, now() - make_interval(days => $8::int)
         from clients where email = $1 returning id, received_at)
       insert into activity (request_id, body, created_by, created_at) select id, 'Request received.', 'Example', received_at from r`,
      [email, title, type, status, priority, next, due, ago]
    );
  }
  await db.query("commit");
  console.log(`Added ${CLIENTS.length} clients and ${REQUESTS.length} requests.`);
}
const { rows: leads } = await db.query("select 1 from leads where email like '%.example' limit 1");
if (leads.length) {
  console.log("The example leads are already there.");
} else {
  for (const lead of LEADS) {
    const email = `${lead[2].split(" ")[0].toLowerCase()}@${lead[0].split(" ")[0].toLowerCase()}.example`;
    await db.query(
      `with l as (
         insert into leads (company, city, contact_name, contact_role, signal, status, next_step, due_on, last_contact_on, email)
         values ($1, $2, $3, $4, $5, $6, $7, (now() at time zone 'America/Los_Angeles')::date + $8::int,
           (now() at time zone 'America/Los_Angeles')::date - $9::int, $10) returning id, last_contact_on, status)
       insert into activity (lead_id, kind, body, created_by, created_at)
       select id, 'Note'::activity_kind, 'Lead added.', 'Example', now() - interval '5 days' from l
       union all
       select id, 'Message sent', 'Message sent.', 'Example', last_contact_on + time '20:00' from l where last_contact_on is not null
       union all
       select id, 'Reply received', 'Reply received.', 'Example', last_contact_on + time '21:00' from l where status = 'Replied'`,
      [...lead, email]
    );
  }
  console.log(`Added ${LEADS.length} leads.`);
}
await db.end();
