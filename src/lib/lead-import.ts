import { parseCsv } from "./parse-csv";

/** Column names we accept, in order of preference. Apollo's names are included. */
const COLUMNS = {
  company: ["company", "company name", "company name for emails", "account name", "organization"],
  contactName: ["contact", "contact name", "name", "full name"],
  firstName: ["first name"],
  lastName: ["last name"],
  contactRole: ["title", "role", "job title"],
  email: ["email", "contact email", "work email"],
  industry: ["industry"],
  employees: ["# employees", "employees", "people", "company size"],
  city: ["city", "company city"],
  state: ["state", "company state"],
  signal: ["signal", "why now"],
  signalUrl: ["signal link", "job post", "job post url"],
  opener: ["opener"],
};

const tidy = (header: string) => header.trim().toLowerCase().replace(/\s+/g, " ");

export function readLeads(csv: string) {
  const [header = [], ...rows] = parseCsv(csv);
  const names = header.map(tidy);
  const indexes = Object.fromEntries(
    Object.entries(COLUMNS).map(([field, options]) => [
      field,
      options.map((option) => names.indexOf(option)).filter((index) => index >= 0),
    ])
  ) as Record<keyof typeof COLUMNS, number[]>;

  const leads = rows.map((cells) => {
    /** The first matching column that isn't empty. Drops the quote mark our own export adds before = + - @. */
    const read = (field: keyof typeof COLUMNS, max = 200) => {
      const value = indexes[field].map((index) => cells[index]?.trim()).find(Boolean);
      return value ? value.replace(/^'(?=[=+\-@])/, "").slice(0, max) : null;
    };
    const email = read("email");
    const employees = read("employees")?.replaceAll(",", "") ?? "";
    const signalUrl = read("signalUrl", 2000);
    const city = read("city");
    const state = read("state");
    return {
      company: read("company"),
      contactName: read("contactName") ?? ([read("firstName"), read("lastName")].filter(Boolean).join(" ") || null),
      contactRole: read("contactRole"),
      email: email && /^\S+@\S+\.\S+$/.test(email) ? email : null,
      industry: read("industry"),
      employees: /^\d{1,9}$/.test(employees) ? Number(employees) : null,
      // California is the home area, so only other states are spelled out.
      city: city && state && !/^(california|ca)$/i.test(state) ? `${city}, ${state}` : city,
      signal: read("signal"),
      signalUrl: signalUrl && isWebAddress(signalUrl) ? signalUrl : null,
      opener: read("opener", 5000),
    };
  });
  return { hasCompanyColumn: indexes.company.length > 0, leads };
}

export function isWebAddress(value: string) {
  return /^https?:\/\//i.test(value) && URL.canParse(value);
}
