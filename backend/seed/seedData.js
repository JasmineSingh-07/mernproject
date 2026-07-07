// Seeds the database with 2 demo users (admin + customer) and 50 realistic
// properties across multiple Indian cities. Run with: npm run seed
import dotenv from "dotenv";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Property from "../models/Property.js";

dotenv.config();

const cities = [
  { city: "Delhi", localities: ["Dwarka", "Rohini", "Saket", "Vasant Kunj"] },
  { city: "Mumbai", localities: ["Andheri", "Bandra", "Powai", "Thane"] },
  { city: "Bengaluru", localities: ["Whitefield", "Koramangala", "HSR Layout", "Indiranagar"] },
  { city: "Pune", localities: ["Hinjewadi", "Baner", "Kothrud", "Viman Nagar"] },
  { city: "Hyderabad", localities: ["Gachibowli", "Kondapur", "Madhapur", "Kukatpally"] },
];

const propertyTypes = ["Apartment", "Villa", "Independent House", "Plot", "Studio"];
const furnishedOptions = ["Furnished", "Semi-Furnished", "Unfurnished"];
const builders = ["Prestige Group", "DLF", "Godrej Properties", "Sobha Ltd", "Lodha Group", "Brigade Group"];
const nameAdjectives = ["Green", "Royal", "Sunrise", "Silver", "Golden", "Elite", "Grand", "Serene", "Emerald", "Crystal"];
const nameNouns = ["Residency", "Heights", "Enclave", "Meadows", "Towers", "Gardens", "Park View", "Orchid", "Nest", "Vista"];

const randomFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomBool = (probabilityTrue = 0.5) => Math.random() < probabilityTrue;

const placeholderImage = (seed) => `https://picsum.photos/seed/property${seed}/800/600`;

const generateProperty = (index) => {
  const cityData = randomFrom(cities);
  const locality = randomFrom(cityData.localities);
  const bedrooms = randomInt(1, 5);
  const propertyType = randomFrom(propertyTypes);
  const area = randomInt(450, 3500);
  // Rough price model: base rate per sqft varies with city + randomness
  const baseRatePerSqft = randomInt(4000, 12000);
  const price = Math.round((area * baseRatePerSqft) / 100000) * 100000; // round to nearest lakh

  return {
    title: `${randomFrom(nameAdjectives)} ${randomFrom(nameNouns)}`,
    description: `A beautiful ${bedrooms} BHK ${propertyType.toLowerCase()} located in ${locality}, ${cityData.city}. Offers modern amenities, ample natural light, and easy connectivity to major hubs.`,
    price,
    city: cityData.city,
    location: locality,
    address: `${randomInt(1, 200)}, ${locality} Main Road, ${cityData.city}`,
    bedrooms,
    bathrooms: Math.max(1, bedrooms - randomInt(0, 1)),
    area,
    propertyType,
    builder: randomFrom(builders),
    parking: randomBool(0.7),
    furnishedStatus: randomFrom(furnishedOptions),
    amenities: {
      lift: randomBool(0.6),
      swimmingPool: randomBool(0.35),
      gym: randomBool(0.4),
      security: randomBool(0.75),
      garden: randomBool(0.4),
      petFriendly: randomBool(0.5),
      schoolNearby: randomBool(0.5),
      hospitalNearby: randomBool(0.5),
      metroNearby: randomBool(0.45),
    },
    images: [placeholderImage(index), placeholderImage(index + 100), placeholderImage(index + 200)],
    availability: randomBool(0.6) ? "Ready to Move" : "Under Construction",
    views: randomInt(0, 500),
  };
};

const seed = async () => {
  try {
    await connectDB();

    await User.deleteMany();
    await Property.deleteMany();

    await User.create([
      { name: "Admin User", email: "admin@example.com", password: "admin123", role: "admin", phone: "9999999999" },
      { name: "Demo Customer", email: "customer@example.com", password: "customer123", role: "customer", phone: "8888888888" },
    ]);

    const properties = Array.from({ length: 50 }, (_, i) => generateProperty(i + 1));
    await Property.insertMany(properties);

    console.log("Seed complete: 2 users, 50 properties inserted.");
    console.log("Admin login -> admin@example.com / admin123");
    console.log("Customer login -> customer@example.com / customer123");
    process.exit();
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
};

seed();
