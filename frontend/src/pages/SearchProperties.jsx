import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { SlidersHorizontal, Sparkles, ListFilter } from "lucide-react";
import api from "../services/api";
import PropertyCard from "../components/PropertyCard";
import LoadingSkeleton from "../components/LoadingSkeleton";

const amenityOptions = [
  { key: "parking", label: "Parking" },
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

const recommendAmenityOptions = amenityOptions.filter((a) => a.key !== "parking");
const propertyTypes = ["Apartment", "Villa", "Independent House", "Plot", "Studio"];

const SearchProperties = () => {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState("browse"); // "browse" | "recommend"

  // ---- Browse & Filter state ----
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    city: "",
    propertyType: "",
    bedrooms: "",
    minPrice: "",
    maxPrice: "",
    furnishedStatus: "",
  });
  const [amenities, setAmenities] = useState({});
  const [results, setResults] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // ---- AI Recommend state ----
  const [recForm, setRecForm] = useState({ budget: "", city: "", location: "", propertyType: "", bedrooms: "" });
  const [recAmenities, setRecAmenities] = useState([]);
  const [recResults, setRecResults] = useState(null);
  const [recLoading, setRecLoading] = useState(false);
  const [recSource, setRecSource] = useState(null);

  const fetchProperties = async (pageOverride = page) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => v && params.append(k, v));
      Object.entries(amenities).forEach(([k, v]) => v && params.append(k, "true"));
      params.append("page", pageOverride);
      params.append("limit", 9);

      const { data } = await api.get(`/properties?${params.toString()}`);
      setResults(data.properties);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties(1);
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterChange = (key, value) => setFilters({ ...filters, [key]: value });
  const toggleAmenity = (key) => setAmenities({ ...amenities, [key]: !amenities[key] });

  const applyFilters = () => {
    setPage(1);
    fetchProperties(1);
  };

  const changePage = (newPage) => {
    setPage(newPage);
    fetchProperties(newPage);
  };

  const toggleRecAmenity = (key) => {
    setRecAmenities((prev) => (prev.includes(key) ? prev.filter((a) => a !== key) : [...prev, key]));
  };

  const handleRecommendSubmit = async (e) => {
    e.preventDefault();
    setRecLoading(true);
    setRecResults(null);
    try {
      const { data } = await api.post("/recommend/ai", { ...recForm, amenities: recAmenities });
      setRecResults(data.recommendations);
      setRecSource(data.source);
      if (data.recommendations.length === 0) toast("No strong matches found — try adjusting your preferences.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not fetch recommendations");
    } finally {
      setRecLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">Find Your Property</h1>

        {/* Mode toggle */}
        <div className="inline-flex bg-gray-100 rounded-lg p-1 self-start">
          <button
            onClick={() => setMode("browse")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${mode === "browse" ? "bg-white shadow text-brand-600" : "text-gray-500"}`}
          >
            <ListFilter size={16} /> Browse & Filter
          </button>
          <button
            onClick={() => setMode("recommend")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${mode === "recommend" ? "bg-white shadow text-brand-600" : "text-gray-500"}`}
          >
            <Sparkles size={16} /> AI Recommend
          </button>
        </div>
      </div>

      {mode === "browse" ? (
        <>
          <div className="flex justify-end mb-4 md:hidden">
            <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary flex items-center gap-2 text-sm">
              <SlidersHorizontal size={16} /> Filters
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Filter Sidebar */}
            <aside className={`${showFilters ? "block" : "hidden"} md:block card p-5 h-fit space-y-4`}>
              <input
                placeholder="Search by name, city..."
                className="input-field"
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
              />
              <input placeholder="City" className="input-field" value={filters.city} onChange={(e) => handleFilterChange("city", e.target.value)} />

              <select className="input-field" value={filters.propertyType} onChange={(e) => handleFilterChange("propertyType", e.target.value)}>
                <option value="">Any Property Type</option>
                {propertyTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>

              <select className="input-field" value={filters.bedrooms} onChange={(e) => handleFilterChange("bedrooms", e.target.value)}>
                <option value="">Any BHK</option>
                {[1, 2, 3, 4, 5].map((b) => <option key={b} value={b}>{b} BHK</option>)}
              </select>

              <div className="flex gap-2">
                <input type="number" placeholder="Min ₹" className="input-field" value={filters.minPrice} onChange={(e) => handleFilterChange("minPrice", e.target.value)} />
                <input type="number" placeholder="Max ₹" className="input-field" value={filters.maxPrice} onChange={(e) => handleFilterChange("maxPrice", e.target.value)} />
              </div>

              <select className="input-field" value={filters.furnishedStatus} onChange={(e) => handleFilterChange("furnishedStatus", e.target.value)}>
                <option value="">Any Furnishing</option>
                <option>Furnished</option>
                <option>Semi-Furnished</option>
                <option>Unfurnished</option>
              </select>

              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Amenities</p>
                <div className="grid grid-cols-2 gap-2">
                  {amenityOptions.map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-2 text-sm text-gray-600">
                      <input type="checkbox" checked={!!amenities[key]} onChange={() => toggleAmenity(key)} />
                      {label}
                    </label>
                  ))}
                </div>
              </div>

              <button onClick={applyFilters} className="btn-primary w-full">Apply Filters</button>
            </aside>

            {/* Results */}
            <div className="md:col-span-3">
              {loading ? (
                <LoadingSkeleton count={6} />
              ) : results.length === 0 ? (
                <p className="text-gray-500 text-center py-20">No properties matched your filters. Try broadening your search.</p>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {results.map((p) => <PropertyCard key={p._id} property={p} />)}
                  </div>

                  {totalPages > 1 && (
                    <div className="flex justify-center gap-2 mt-8">
                      {Array.from({ length: totalPages }).map((_, i) => (
                        <button
                          key={i}
                          onClick={() => changePage(i + 1)}
                          className={`w-9 h-9 rounded-lg text-sm font-medium ${page === i + 1 ? "bg-brand-600 text-white" : "bg-white border border-gray-200 text-gray-600"}`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <Sparkles className="mx-auto text-brand-600 mb-2" size={32} />
            <p className="text-gray-500 text-sm mt-1">
              Tell us what matters most — Groq AI reads your preferences against every listing and picks your Top 5, with the local weighted engine as a backup if AI is unavailable.
            </p>
          </div>

          <form onSubmit={handleRecommendSubmit} className="card p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
            <div>
              <label className="text-sm font-medium text-gray-700">Budget (₹)</label>
              <input type="number" className="input-field mt-1" placeholder="e.g. 7500000" value={recForm.budget} onChange={(e) => setRecForm({ ...recForm, budget: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">City</label>
              <input className="input-field mt-1" placeholder="e.g. Bengaluru" value={recForm.city} onChange={(e) => setRecForm({ ...recForm, city: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Locality (optional)</label>
              <input className="input-field mt-1" placeholder="e.g. Whitefield" value={recForm.location} onChange={(e) => setRecForm({ ...recForm, location: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Property Type</label>
              <select className="input-field mt-1" value={recForm.propertyType} onChange={(e) => setRecForm({ ...recForm, propertyType: e.target.value })}>
                <option value="">Any</option>
                {propertyTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Bedrooms (BHK)</label>
              <select className="input-field mt-1" value={recForm.bedrooms} onChange={(e) => setRecForm({ ...recForm, bedrooms: e.target.value })}>
                <option value="">Any</option>
                {[1, 2, 3, 4, 5].map((b) => <option key={b} value={b}>{b} BHK</option>)}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700 block mb-2">Preferred Amenities</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {recommendAmenityOptions.map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-2 text-sm text-gray-600">
                    <input type="checkbox" checked={recAmenities.includes(key)} onChange={() => toggleRecAmenity(key)} />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" disabled={recLoading} className="btn-primary sm:col-span-2">
              {recLoading ? "Finding your matches..." : "Get AI Recommendations"}
            </button>
          </form>

          {recLoading && <LoadingSkeleton count={5} />}

          {recResults && recResults.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Top {recResults.length} Matches For You</h2>
                {recSource && (
                  <span className="text-xs text-gray-400">
                    {recSource === "grok" || recSource === "groq" ? "Powered by Groq AI" : "Weighted engine (AI fallback)"}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {recResults.map((p) => (
                  <div key={p._id}>
                    <PropertyCard property={p} />
                    {p.aiReason && <p className="text-xs text-gray-500 italic mt-2 px-1">"{p.aiReason}"</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchProperties;
