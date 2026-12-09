// Demo listings, loaded once into an empty database so the site never looks empty.
// The admin can edit or delete them from /admin. Set SEED_DEMO=false to skip.
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { slugify } from "./validate.js";

const u = (id, w) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=72`;
const img = (id) => ({ src: u(id, 1800), thumb: u(id, 720), ratio: 1.5 });
const P = {
  sunset: "photo-1507525428034-b723cf961d3e",
  palms: "photo-1506953823976-52e1fdc0149a",
  dusk: "photo-1473116763249-2faaef81ccda",
  palmBeach: "photo-1468413253725-0d5181091126",
  cottage: "photo-1499793983690-e29da59ef1c2",
  woodResort: "photo-1566073771259-6a8506099945",
  land: "photo-1500382017468-9049fed747ef",
  cliffs: "photo-1510414842594-a61c69b5ae57",
  tropical: "photo-1520250497591-112f2f40a3f4",
  whiteVilla: "photo-1613977257363-707ba9348227",
  palmResort: "photo-1596178065887-1198b6148b2b",
  wave: "photo-1559827260-dc66d52bef19",
  greenCoast: "photo-1512343879784-a960bf40e7f2",
};

const ALL = ["7/12", "8A", "Ferfar", "NA", "CRZ", "Mojni", "Title"];

const demo = [
  { title: "Sagar Kinara Sea-View Plot", place: "Kashid", district: "Raigad", type: "Plot", size: "8 Guntha", price: 68, near: "350 m to Kashid beach", tags: ["NA Plot", "Sea View", "Road touch"], story: "Wake up to the sound of the waves on Kashid's white sand.", images: [P.cliffs, P.dusk, P.palms], featured: true, water: "Gram panchayat line", road: "12 ft tar road", power: "MSEB line at plot" },
  { title: "Devgad Hill-View Farm Land", place: "Devgad", district: "Sindhudurg", type: "Orchard", size: "2 Acre", price: 85, near: "Sea view from the hilltop", tags: ["Farm land", "Well & pump", "Road access"], story: "Two acres of open red-soil land on a hill, with the sea on the horizon.", images: [P.land, P.palms, P.sunset], featured: true, water: "Open well + pump", road: "Kaccha road, 300 m", power: "Single phase", amenities: ["Fenced boundary", "Caretaker available", "Electricity nearby"] },
  { title: "Kaularu Konkani Bungalow", place: "Dapoli", district: "Ratnagiri", type: "Bungalow", size: "3 BHK · 5 Guntha", price: 115, near: "2 km to Ladghar beach", tags: ["Mangalore tiles", "Angan & tulsi", "Ready to move"], story: "A tiled-roof home with an angan, a tulsi vrindavan and a jackfruit tree.", images: [P.cottage, P.palmResort, P.palmBeach], featured: true, water: "Well + borewell", road: "Tar road", power: "3 phase" },
  { title: "Mandwa Jetty Weekend Villa", place: "Alibag", district: "Raigad", type: "Bungalow", size: "4 BHK · Private pool", price: 320, near: "10 min to Mandwa jetty", tags: ["Private pool", "Gated", "Ready to move"], story: "Ferry over on Friday evening, dinner by the pool by 8.", images: [P.whiteVilla, P.tropical, P.sunset], featured: true, water: "Borewell + tanker backup", road: "Tar road", power: "3 phase + inverter" },
  { title: "Diveagar Coconut Grove Plot", place: "Diveagar", district: "Raigad", type: "Orchard", size: "20 Guntha", price: 42, near: "1 km to Diveagar beach", tags: ["Farm land", "Stream on boundary", "Road touch"], story: "A shaded plot among coconut palms, with a stream along one side.", images: [P.palmBeach, P.palms] },
  { title: "Ganpatipule Homestay Land", place: "Ganpatipule", district: "Ratnagiri", type: "Homestay", size: "15 Guntha", price: 55, near: "1.2 km to Ganpati temple", tags: ["NA Plot", "Road touch", "Tourist belt"], story: "Pilgrims and tourists come all year. A ready spot for a 6-room homestay.", images: [P.greenCoast, P.palmBeach], featured: true },
  { title: "Tarkarli Beach Cottages", place: "Malvan", district: "Sindhudurg", type: "Homestay", size: "4 cottages · 12 Guntha", price: 160, near: "Scuba & backwater belt", tags: ["Running business", "CRZ checked"], story: "A working homestay with regular guests and Malvani cooking on site.", images: [P.woodResort, P.tropical] },
  { title: "Laal Maati Starter Plot", place: "Guhagar", district: "Ratnagiri", type: "Plot", size: "5 Guntha", price: 18, near: "3 km to Guhagar beach", tags: ["NA Plot", "EMI option"], story: "Red-soil land on a quiet hill. The easy first step into the Konkan.", images: [P.palms, P.land] },
  { title: "Janjira Fort-View Plot", place: "Murud", district: "Raigad", type: "Plot", size: "6 Guntha", price: 36, near: "View of Murud-Janjira fort", tags: ["NA Plot", "Sea View"], story: "Watch the sun set behind the island fort.", images: [P.dusk, P.wave] },
  { title: "Vengurla Green Acres", place: "Vengurla", district: "Sindhudurg", type: "Orchard", size: "3 Acre", price: 62, near: "4 km to Sagareshwar beach", tags: ["Farm land", "Clear title", "Road access"], story: "Three green acres near the coast: room for a farmhouse and a garden.", images: [P.sunset, P.land] },
  { title: "Shrivardhan Wada-Style Home", place: "Shrivardhan", district: "Raigad", type: "Bungalow", size: "2 BHK · 4 Guntha", price: 78, near: "800 m to Shrivardhan beach", tags: ["Heritage style", "Old well"], story: "A Peshwa-town home with a laterite wall, courtyard and old well.", images: [P.palmResort, P.cottage] },
  { title: "Sawantwadi Farmhouse", place: "Sawantwadi", district: "Sindhudurg", type: "Farmhouse", size: "1 Acre · 2 BHK", price: 72, near: "Near Sawantwadi station", tags: ["Farm + house", "Borewell", "Fenced"], story: "Grow your own vegetables, close to the lake town known for its wooden toys.", images: [P.tropical, P.palms] },
];

export function demoProperties() {
  const base = Date.now();
  return demo.map((d, i) => ({
    id: crypto.randomUUID(),
    slug: slugify(`${d.title} ${d.place}`),
    title: d.title,
    type: d.type,
    district: d.district,
    place: d.place,
    price: d.price,
    size: d.size,
    near: d.near,
    story: d.story,
    description: `${d.story} This ${d.type.toLowerCase()} in ${d.place}, ${d.district} district, comes with papers checked by our team. Call or WhatsApp us to see the 7/12, the boundary map and recent photos, or book a free site visit. (Demo listing: replace with real details from the admin panel.)`,
    tags: d.tags,
    amenities: d.amenities || [],
    papers: d.type === "Orchard" ? ALL.filter((p) => p !== "NA") : ALL,
    water: d.water || "",
    road: d.road || "",
    power: d.power || "",
    mapUrl: "",
    status: "available",
    featured: Boolean(d.featured),
    published: true,
    demo: true,
    images: d.images.map(img),
    brochure: null,
    createdAt: new Date(base - i * 60000).toISOString(),
    updatedAt: new Date(base - i * 60000).toISOString(),
  }));
}

export async function seedIfEmpty(store) {
  if (process.env.SEED_DEMO === "false") return;
  if ((await store.properties.count()) > 0) return;
  for (const p of demoProperties()) await store.properties.create(p);
  console.log("[koknat] loaded demo listings into the empty database");
}

// `npm run seed` loads demo data on demand
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { store, initStore } = await import("./storage/index.js");
  await initStore();
  await seedIfEmpty(store);
  process.exit(0);
}
