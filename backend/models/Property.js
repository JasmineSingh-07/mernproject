import mongoose from "mongoose";

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true }, // stored in rupees
    city: { type: String, required: true },
    location: { type: String, required: true }, // locality
    address: { type: String, required: true },
    bedrooms: { type: Number, required: true }, // BHK
    bathrooms: { type: Number, required: true },
    area: { type: Number, required: true }, // in sq. ft.
    propertyType: {
      type: String,
      enum: ["Apartment", "Villa", "Independent House", "Plot", "Studio"],
      required: true,
    },
    builder: { type: String, default: "N/A" },
    parking: { type: Boolean, default: false },
    furnishedStatus: {
      type: String,
      enum: ["Furnished", "Semi-Furnished", "Unfurnished"],
      default: "Unfurnished",
    },
    amenities: {
      lift: { type: Boolean, default: false },
      swimmingPool: { type: Boolean, default: false },
      gym: { type: Boolean, default: false },
      security: { type: Boolean, default: false },
      garden: { type: Boolean, default: false },
      petFriendly: { type: Boolean, default: false },
      schoolNearby: { type: Boolean, default: false },
      hospitalNearby: { type: Boolean, default: false },
      metroNearby: { type: Boolean, default: false },
    },
    images: [{ type: String }], // array of image URLs
    availability: { type: String, enum: ["Ready to Move", "Under Construction"], default: "Ready to Move" },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Text index to support search suggestions on title/city/location.
propertySchema.index({ title: "text", city: "text", location: "text" });

export default mongoose.model("Property", propertySchema);
