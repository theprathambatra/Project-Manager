import { today, cleanLead, stages, crew } from "./model.js";
const names =
  "Ananya Sharma,Rohan Mehta,Priya Kapoor,Aditya Singh,Neha Gupta,Karan Malhotra,Ishita Verma,Arjun Khanna,Diya Arora,Aman Jain,Nikita Rao,Dev Patel,Riya Sethi,Samir Sen,Varun Saxena,Kavya Das,Simran Gill,Vedant Shah,Aanya Roy,Maya Joshi,Rahul Chadha,Aditi Bajaj,Ankit Yadav,Zoya Khan,Vikram Bose,Meera Naik,Sid Khurana,Roshni Dutt,Aryan Lal,Harsh Tiwari,Shruti Bansal,Naman Kaur,Deepak Goel,Anjali Rana,Tara Kapoor,Nikhil Kumar,Shreya Arora,Vihaan Anand,Akash Sharma,Sahil Khanna,Payal Chopra,Manish Soni,Avni Shah,Manav Das,Divya Gill,Kiara Mishra,Sonia Kapoor,Mohit Rai".split(
    ",",
  );
const displayNames = (import.meta.env?.VITE_DEMO_NAMES || "").split(",");
const team = crew.map((slot, i) => ({
  ...slot,
  id: "crew-" + i,
  name: displayNames[i]?.trim() || slot.area,
  admin: i < 4,
}));
const sampleOwner = (i) => team[i % team.length].id;
// Preserve edited leads while retiring the old demo identities. Only untouched
// fixture assignments are redistributed. Custom assignments become unassigned.
function migrateOwners(leads) {
  const oldOrder = [0, 1, 2, 0, 3, 1, 0, 2, 3];
  for (const l of leads) {
    if (!l.owner || team.some((t) => t.id === l.owner)) continue;
    const i = /^sample(\d+)$/.exec(l.id)?.[1];
    l.owner =
      i !== undefined &&
      l.updated === l.created &&
      l.owner === "demo" + oldOrder[i % 9]
        ? sampleOwner(Number(i))
        : "";
  }
}
function seed() {
  const order = [0, 1, 2, 3, 4, 5, 2, 1, 0, 4, 1, 0, 2, 1, 3, 0];
  return names.map((name, i) => {
    const created =
      Date.now() -
      ([2, 8, 15, 27, 45, 64, 110, 185, 260, 345][i] || (i - 9) * 780) * 60000;
    const wa = [2, 5, 9].includes(i % 10),
      gmail = i % 10 === 7;
    return {
      id: "sample" + i,
      name,
      created,
      updated: created,
      phone: "+91 00000 " + String(13248 + i * 1277).padStart(5, "0"),
      email: name.toLowerCase().replace(" ", ".") + "@example.com",
      source: gmail ? "Gmail" : wa ? "WhatsApp" : "Instagram Ads",
      campaign:
        gmail || wa
          ? ""
          : ["Website design", "Brand identity", "Social media"][i % 3],
      status: stages[order[i % 16]],
      owner: sampleOwner(i),
      due: [1, 2, 3, 6, 7, 11, 12].includes(i)
        ? today(Date.now() + ([1, 2, 3].includes(i) ? 0 : i - 5) * 86400000)
        : "",
      notes: "",
      messages: [
        {
          body:
            order[i % 16] === 3
              ? "Love it. Can we circle back once the budget is confirmed?"
              : [
                  "Hi, could you share your website packages?",
                  "We’re looking for help with a new brand. Can we schedule a call?",
                  "Hi! I’d like a quote for social media management.",
                ][i % 3],
          time: created,
        },
      ],
    };
  });
}
const key = "leadloop-demo-1";
export function demo(action, data) {
  if (action === "reset") localStorage.removeItem(key);
  let leads = JSON.parse(localStorage.getItem(key) || "null") || seed();
  migrateOwners(leads);
  if (action === "simulate") {
    const now = Date.now();
    leads.unshift({
      ...cleanLead(
        {
          name: "Demo enquiry " + (leads.length + 1),
          phone: "+91 00000 " + String(now).slice(-5),
          status: "New",
          source: "Instagram Ads",
          campaign: "Studio launch",
        },
        team,
      ),
      messages: [
        {
          time: now,
          body: "I saw your Instagram ad. Could you share a quote?",
        },
      ],
    });
  }
  if (action === "save") {
    const old = leads.find((l) => l.id === data.id);
    if (data.id && old?.updated !== data.updated)
      throw Error("This lead changed. Reopen it and try again.");
    const lead = cleanLead(data, team, old);
    leads = [lead, ...leads.filter((l) => l.id !== lead.id)];
  }
  localStorage.setItem(key, JSON.stringify(leads));
  return { leads, team, me: team[0], admin: team[0].admin, demo: true };
}
