export const crew = [
  { area: "Branding", title: "Brand Cupid" },
  { area: "Sales", title: "Deal Whisperer" },
  { area: "Content", title: "Scroll Stopper" },
  { area: "Development", title: "Bug Exorcist" },
  { area: "Websites", title: "Lord of the Links" },
];

// IDs match persisted lead records. Keep conversational labels out of storage.
export const pipeline = [
  {
    id: "New",
    label: "New match",
    heading: "New matches",
    meaning: "New enquiry",
    color: "#ff99cf",
  },
  {
    id: "Contacted",
    label: "Talking stage",
    heading: "Talking stage",
    meaning: "Contacted",
    color: "#74c6ff",
  },
  {
    id: "Good response",
    label: "Green flag",
    heading: "Green flags",
    meaning: "Good response",
    color: "#91ef71",
  },
  {
    id: "Unsure",
    label: "Situationship",
    heading: "Situationships",
    meaning: "Still deciding",
    color: "#ffde45",
  },
  {
    id: "No response",
    label: "Ghosted",
    heading: "Ghosted",
    meaning: "No response",
    color: "#b89aff",
  },
  {
    id: "Rejected",
    label: "Red flag",
    heading: "Red flags",
    meaning: "Rejected",
    color: "#ff796e",
  },
];
export const stages = pipeline.map((stage) => stage.id);
export const stageFor = (id) => pipeline.find((stage) => stage.id === id);
export const stageOptions = pipeline.map(({ id, label, meaning }) => ({
  id,
  name: label + " · " + meaning,
}));
export const sources = [
  "Instagram Ads",
  "WhatsApp",
  "Meta Ads",
  "Gmail",
  "Referral",
  "Other",
];
export const today = (t = Date.now()) =>
  new Date(+t + 19800000).toISOString().slice(0, 10);
export function phoneNumber(phone) {
  let digits = phone.replace(/[^0-9]/g, "");
  if (digits.length === 10 && !phone.startsWith("+")) digits = "91" + digits;
  return digits;
}
export function cleanLead(data, team, old) {
  const fields = [
    "name",
    "phone",
    "email",
    "status",
    "source",
    "owner",
    "due",
    "notes",
    "campaign",
  ];
  const lead = old
    ? { ...old }
    : { id: crypto.randomUUID(), created: Date.now(), messages: [] };
  for (const key of fields)
    lead[key] = String(data[key] ?? lead[key] ?? "").trim();
  const fail = (m) => {
    throw new Error(m);
  };
  if (!lead.name || lead.name.length > 100)
    fail("Enter a name up to 100 characters.");
  if (!lead.phone && !lead.email)
    fail("Add a WhatsApp number or an email address.");
  if (
    lead.phone &&
    (!/^\+?[0-9 ()-]+$/.test(lead.phone) ||
      !/^\d{7,15}$/.test(phoneNumber(lead.phone)) ||
      lead.phone.length > 32)
  )
    fail("Enter a valid number with country code.");
  if (
    lead.email &&
    (!/^[a-zA-Z0-9._+%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(lead.email) ||
      lead.email.length > 254)
  )
    fail("Check the email address.");
  if (
    !stages.includes(lead.status) ||
    !sources.includes(lead.source) ||
    (lead.owner && !team.some((t) => t.id === lead.owner))
  )
    fail("Check the status, source and assignee.");
  if (
    lead.due &&
    (!/^\d{4}-\d\d-\d\d$/.test(lead.due) ||
      !Number.isFinite(Date.parse(lead.due)) ||
      today(Date.parse(lead.due)) !== lead.due)
  )
    fail("Choose a valid follow-up date.");
  if (lead.notes.length > 5000 || lead.campaign.length > 250)
    fail("Shorten the notes or campaign name.");
  lead.updated = Math.max(Date.now(), (old?.updated || 0) + 1);
  return lead;
}
export function rows(leads, team) {
  return [
    [
      "Name",
      "WhatsApp",
      "Email",
      "Source",
      "Status",
      "Assigned to",
      "Follow-up (IST)",
      "Campaign",
      "Ad ID",
      "Notes",
      "Created (UTC)",
      "Updated (UTC)",
      "Latest message",
      "Lead ID",
    ],
    ...leads.map((l) => [
      l.name,
      l.phone,
      l.email,
      l.source,
      stageFor(l.status).label,
      team.find((t) => t.id === l.owner)?.name || "",
      l.due,
      l.campaign,
      l.ad || "",
      l.notes,
      new Date(l.created).toISOString(),
      new Date(l.updated).toISOString(),
      l.messages.at(-1)?.body || "",
      l.id,
    ]),
  ];
}
export function csv(leads, team) {
  return (
    "\uFEFF" +
    rows(leads, team)
      .map((row) =>
        row
          .map(
            (cell) =>
              '"' +
              String(cell)
                .replace(/^(?=\s*[=+@-]|[\t\r\n])/, "'")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n")
  );
}
