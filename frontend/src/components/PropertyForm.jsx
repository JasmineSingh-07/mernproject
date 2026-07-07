import { useState } from "react";

const propertyTypes = ["Apartment", "Villa", "Independent House", "Plot", "Studio"];
const furnishedOptions = ["Furnished", "Semi-Furnished", "Unfurnished"];
const availabilityOptions = ["Ready to Move", "Under Construction"];
const amenityOptions = [
  { key: "lift", label: "Lift" },
  { key: "swimmingPool", label: "Swimming Pool" },
  { key: "gym", label: "Gym" },
  { key: "security", label: "Security" },
  { key: "garden", label: "Garden" },
  { key: "petFriendly", label: "Pet Friendly" },
  { key: "schoolNearby", label: "School Nearby" },
  { key: "hospitalNearby", label: "Hospital Nearby" },
  { key: "metroNearby", label: "Metro Nearby" },
];

const emptyForm = {
  title: "", description: "", price: "", city: "", location: "", address: "",
  bedrooms: "", bathrooms: "", area: "", propertyType: "Apartment", builder: "",
  parking: false, furnishedStatus: "Unfurnished", availability: "Ready to Move",
  images: "", amenities: {},
};

// Shared form used by both "Add Property" and "Edit Property" admin pages.
const PropertyForm = ({ initialValues, onSubmit, submitLabel = "Save Property" }) => {
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ...initialValues,
    images: initialValues?.images?.join(", ") || "",
    amenities: initialValues?.amenities || {},
  }));
  const [saving, setSaving] = useState(false);

  const update = (key, value) => setForm({ ...form, [key]: value });
  const toggleAmenity = (key) => setForm({ ...form, amenities: { ...form.amenities, [key]: !form.amenities[key] } });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSubmit({
        ...form,
        price: Number(form.price),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        area: Number(form.area),
        images: form.images.split(",").map((s) => s.trim()).filter(Boolean),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="sm:col-span-2">
        <label className="text-sm font-medium text-gray-700">Title</label>
        <input required className="input-field mt-1" value={form.title} onChange={(e) => update("title", e.target.value)} />
      </div>

      <div className="sm:col-span-2">
        <label className="text-sm font-medium text-gray-700">Description</label>
        <textarea required rows={3} className="input-field mt-1" value={form.description} onChange={(e) => update("description", e.target.value)} />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Price (₹)</label>
        <input type="number" required className="input-field mt-1" value={form.price} onChange={(e) => update("price", e.target.value)} />
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700">Builder</label>
        <input className="input-field mt-1" value={form.builder} onChange={(e) => update("builder", e.target.value)} />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">City</label>
        <input required className="input-field mt-1" value={form.city} onChange={(e) => update("city", e.target.value)} />
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700">Locality</label>
        <input required className="input-field mt-1" value={form.location} onChange={(e) => update("location", e.target.value)} />
      </div>

      <div className="sm:col-span-2">
        <label className="text-sm font-medium text-gray-700">Full Address</label>
        <input required className="input-field mt-1" value={form.address} onChange={(e) => update("address", e.target.value)} />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Bedrooms (BHK)</label>
        <input type="number" required className="input-field mt-1" value={form.bedrooms} onChange={(e) => update("bedrooms", e.target.value)} />
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700">Bathrooms</label>
        <input type="number" required className="input-field mt-1" value={form.bathrooms} onChange={(e) => update("bathrooms", e.target.value)} />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Area (sqft)</label>
        <input type="number" required className="input-field mt-1" value={form.area} onChange={(e) => update("area", e.target.value)} />
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700">Property Type</label>
        <select className="input-field mt-1" value={form.propertyType} onChange={(e) => update("propertyType", e.target.value)}>
          {propertyTypes.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Furnished Status</label>
        <select className="input-field mt-1" value={form.furnishedStatus} onChange={(e) => update("furnishedStatus", e.target.value)}>
          {furnishedOptions.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700">Availability</label>
        <select className="input-field mt-1" value={form.availability} onChange={(e) => update("availability", e.target.value)}>
          {availabilityOptions.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="sm:col-span-2">
        <label className="text-sm font-medium text-gray-700">Image URLs (comma-separated)</label>
        <input className="input-field mt-1" placeholder="https://... , https://..." value={form.images} onChange={(e) => update("images", e.target.value)} />
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-600">
        <input type="checkbox" checked={form.parking} onChange={(e) => update("parking", e.target.checked)} />
        Parking Available
      </label>

      <div className="sm:col-span-2">
        <label className="text-sm font-medium text-gray-700 block mb-2">Amenities</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {amenityOptions.map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 text-sm text-gray-600">
              <input type="checkbox" checked={!!form.amenities[key]} onChange={() => toggleAmenity(key)} />
              {label}
            </label>
          ))}
        </div>
      </div>

      <button type="submit" disabled={saving} className="btn-primary sm:col-span-2">
        {saving ? "Saving..." : submitLabel}
      </button>
    </form>
  );
};

export default PropertyForm;
