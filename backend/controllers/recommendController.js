import Property from "../models/Property.js";
import { askGroq } from "../utils/groqClient.js";

/**
 * Weighted scoring recommendation engine.
 *
 * Weights (sum to 100):
 *   Budget match      = 40
 *   Location match    = 30
 *   Amenities match   = 15  (proportional to how many requested amenities are present)
 *   Property type     = 10
 *   Bedrooms (BHK)    = 5
 *
 * Budget match is proportional rather than all-or-nothing: a property priced
 * exactly at/under budget scores full marks, while one slightly over budget
 * still gets partial credit so the list isn't overly sparse.
 */
const scoreProperty = (property, preferences) => {
  const { budget, city, location, propertyType, bedrooms, amenities = [] } = preferences;
  let score = 0;
  const breakdown = {};

  // Budget match (40%) — proportional based on how close price is to budget
  if (budget) {
    const budgetNum = Number(budget);
    let budgetScore = 0;
    if (property.price <= budgetNum) {
      budgetScore = 40;
    } else {
      const overBy = (property.price - budgetNum) / budgetNum;
      // Lose points the further over budget, floor at 0
      budgetScore = Math.max(40 - overBy * 100, 0);
    }
    score += budgetScore;
    breakdown.budget = Math.round(budgetScore);
  }

  // Location match (30%) — city + locality
  if (city || location) {
    let locationScore = 0;
    const cityMatch = city && property.city.toLowerCase() === city.toLowerCase();
    const localityMatch =
      location && property.location.toLowerCase().includes(location.toLowerCase());
    if (cityMatch && localityMatch) locationScore = 30;
    else if (cityMatch || localityMatch) locationScore = 18;
    score += locationScore;
    breakdown.location = locationScore;
  }

  // Amenities match (15%) — proportional to requested amenities present
  if (amenities.length > 0) {
    const matched = amenities.filter((a) => property.amenities?.[a]).length;
    const amenityScore = (matched / amenities.length) * 15;
    score += amenityScore;
    breakdown.amenities = Math.round(amenityScore);
  }

  // Property type match (10%)
  if (propertyType) {
    const typeScore = property.propertyType === propertyType ? 10 : 0;
    score += typeScore;
    breakdown.propertyType = typeScore;
  }

  // Bedrooms match (5%)
  if (bedrooms) {
    const bedroomScore = property.bedrooms === Number(bedrooms) ? 5 : 0;
    score += bedroomScore;
    breakdown.bedrooms = bedroomScore;
  }

  return { score: Math.round(score), breakdown };
};

// @desc    Recommend top 5 properties based on weighted preference matching
// @route   POST /api/recommend
export const recommendProperties = async (req, res, next) => {
  try {
    const { budget, city, location, propertyType, bedrooms, amenities } = req.body;

    if (!budget && !city && !propertyType && !bedrooms) {
      return res.status(400).json({ message: "Provide at least one preference to get recommendations" });
    }

    const allProperties = await Property.find();

    const scored = allProperties.map((property) => {
      const { score, breakdown } = scoreProperty(property, {
        budget,
        city,
        location,
        propertyType,
        bedrooms,
        amenities: amenities || [],
      });
      return {
        property,
        matchScore: score,
        breakdown,
      };
    });

    const top5 = scored
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 5)
      .map((item) => ({
        ...item.property.toObject(),
        matchScore: item.matchScore,
        matchBreakdown: item.breakdown,
      }));

    res.json({ recommendations: top5 });
  } catch (error) {
    next(error);
  }
};

/**
 * Builds a compact text summary of a property for the AI prompt, keeping
 * the payload small since we may be describing up to ~50 properties.
 */
const summarizeProperty = (p) => {
  const amenityList = Object.entries(p.amenities || {})
    .filter(([, v]) => v)
    .map(([k]) => k)
    .join(", ") || "none listed";

  return `ID: ${p._id} | ${p.title} | ${p.propertyType} | ${p.bedrooms}BHK/${p.bathrooms}Bath | ${p.area} sqft | ₹${p.price} | ${p.location}, ${p.city} | Furnishing: ${p.furnishedStatus} | Parking: ${p.parking ? "yes" : "no"} | Amenities: ${amenityList} | Availability: ${p.availability}`;
};

// @desc    AI-powered recommendation using Groq. Falls back to the
//          local weighted-scoring engine if Groq is unavailable or unconfigured.
// @route   POST /api/recommend/ai
export const recommendPropertiesAI = async (req, res, next) => {
  try {
    const { budget, city, location, propertyType, bedrooms, amenities } = req.body;

    if (!budget && !city && !propertyType && !bedrooms) {
      return res.status(400).json({ message: "Provide at least one preference to get recommendations" });
    }

    const allProperties = await Property.find();

    if (allProperties.length === 0) {
      return res.json({ recommendations: [], source: "none", note: "No properties in the database yet." });
    }

    const propertyListing = allProperties.map(summarizeProperty).join("\n");

    const systemPrompt = `You are a real estate matching assistant. You will be given a list of properties and a buyer's preferences. Pick the TOP 5 best-matching properties. Respond with ONLY valid JSON (no markdown, no commentary) in this exact shape:
[{"id": "<property ID>", "matchScore": <0-100 integer>, "reason": "<one short sentence, under 20 words>"}]
Order the array by matchScore descending. Only include IDs from the provided list.`;

    const userPrompt = `Buyer preferences:
- Budget: ${budget ? `₹${budget}` : "not specified"}
- City: ${city || "not specified"}
- Locality: ${location || "not specified"}
- Property type: ${propertyType || "not specified"}
- Bedrooms (BHK): ${bedrooms || "not specified"}
- Preferred amenities: ${amenities?.length ? amenities.join(", ") : "none specified"}

Available properties:
${propertyListing}`;

    let aiResults;
    try {
      const raw = await askGroq({ systemPrompt, userPrompt });
      const cleaned = raw.replace(/```json|```/g, "").trim();
      aiResults = JSON.parse(cleaned);
    } catch (aiError) {
      console.error("Groq recommendation failed, falling back to weighted engine:", aiError.message);
      // Fall back to the local weighted-scoring algorithm (see recommendProperties above)
      const scored = allProperties.map((property) => {
        const { score, breakdown } = scoreProperty(property, {
          budget, city, location, propertyType, bedrooms, amenities: amenities || [],
        });
        return { property, matchScore: score, breakdown };
      });
      const top5 = scored
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 5)
        .map((item) => ({
          ...item.property.toObject(),
          matchScore: item.matchScore,
          matchBreakdown: item.breakdown,
        }));
      return res.json({ recommendations: top5, source: "fallback-weighted-engine" });
    }

    const propertyMap = new Map(allProperties.map((p) => [p._id.toString(), p]));
    const recommendations = aiResults
      .filter((r) => propertyMap.has(r.id))
      .map((r) => ({
        ...propertyMap.get(r.id).toObject(),
        matchScore: r.matchScore,
        aiReason: r.reason,
      }));

    res.json({ recommendations, source: "groq" });
  } catch (error) {
    next(error);
  }
};
