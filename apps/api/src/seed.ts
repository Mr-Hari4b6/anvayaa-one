// Sample data only. Upserts, so it is safe to run again.
import type { Customer, Partner, ServiceRequest, Emergency } from "@anvayaa/shared";
import { db } from "./db";

async function main() {
  const d = await db();
  const put = async <T extends { _id: string }>(name: string, doc: T) => d.collection<{ _id: string }>(name).replaceOne({ _id: doc._id }, doc, { upsert: true });
  await put<Customer>("customers", { _id: "CUS-0001", name: "Customer A", city: "Bengaluru", since: "2022-04-01", renewals: 4, dependents: [{ relation: "Mother", age: 74 }, { relation: "Father", age: 78 }] });
  await put<Partner>("partners", { _id: "PRT-001", type: "Ambulance partner", registeredOn: "2024-03-12", contractValidTill: "2027-03-11", rateCard: [{ item: "Basic life support", price: 3500 }], pending: 21500, totalPaid: 386000, revenue: 62400 });
  await put<ServiceRequest>("requests", { _id: "REQ-1042", customerId: "CUS-0001", kind: "Care visit", status: "open" });
  await put<Emergency>("emergencies", { _id: "EMG-0072", customerId: "CUS-0001", classification: "real", partnerId: "PRT-001", closed: false });
  await d.collection("requests").createIndex({ customerId: 1, status: 1 });
  await d.collection("emergencies").createIndex({ customerId: 1 });
  console.log("Seeded sample data");
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
