import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Sparkles, ShieldCheck, TrendingUp, Users } from "lucide-react";
import api from "../services/api";
import PropertyCard from "../components/PropertyCard";
import LoadingSkeleton from "../components/LoadingSkeleton";

const stats = [
  { label: "Properties Listed", value: "500+", icon: TrendingUp },
  { label: "Happy Customers", value: "1,200+", icon: Users },
  { label: "Cities Covered", value: "5", icon: ShieldCheck },
];

const testimonials = [
  { name: "Ananya R.", text: "Found my dream apartment in Bengaluru within a week, and the match score genuinely helped me shortlist faster." },
  { name: "Vikram S.", text: "The recommendation engine understood my budget better than most agents I've spoken to." },
  { name: "Priya M.", text: "Clean UI, easy search filters, and the wishlist feature made comparing homes painless." },
];

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await api.get("/properties?limit=6");
        setFeatured(data.properties);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/search?search=${encodeURIComponent(query)}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-600 to-brand-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl sm:text-5xl font-bold mb-4">Find a home that actually fits you</h1>
          <p className="text-brand-100 max-w-xl mx-auto mb-8">
            EstateMatch ranks properties for you using a weighted scoring engine — not just filters — so the top result is genuinely your best match.
          </p>

          <form onSubmit={handleSearch} className="max-w-xl mx-auto flex bg-white rounded-lg overflow-hidden shadow-lg">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by city, locality or property name..."
              className="flex-1 px-4 py-3 text-gray-800 focus:outline-none"
            />
            <button type="submit" className="bg-brand-600 hover:bg-brand-700 px-5 flex items-center gap-2">
              <Search size={18} /> Search
            </button>
          </form>

          <button
            onClick={() => navigate("/search")}
            className="mt-6 inline-flex items-center gap-2 text-sm font-medium bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full transition-colors"
          >
            <Sparkles size={16} /> Get personalized recommendations
          </button>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 -mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card p-5 flex items-center gap-4">
            <div className="bg-brand-50 text-brand-600 p-3 rounded-full"><Icon size={22} /></div>
            <div>
              <p className="text-xl font-bold text-gray-800">{value}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Featured Properties */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <h2 className="text-2xl font-bold mb-6">Featured Properties</h2>
        {loading ? <LoadingSkeleton count={6} /> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((p) => <PropertyCard key={p._id} property={p} />)}
          </div>
        )}
      </section>

      {/* Why Choose Us */}
      <section className="bg-white border-y border-gray-100 py-14">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold mb-8 text-center">Why Choose EstateMatch</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="text-center">
              <Sparkles className="mx-auto text-brand-600 mb-3" size={32} />
              <h3 className="font-semibold mb-1">Smart Matching</h3>
              <p className="text-sm text-gray-500">A weighted scoring algorithm ranks properties against your actual priorities.</p>
            </div>
            <div className="text-center">
              <ShieldCheck className="mx-auto text-brand-600 mb-3" size={32} />
              <h3 className="font-semibold mb-1">Verified Listings</h3>
              <p className="text-sm text-gray-500">Every listing includes detailed specs, amenities and nearby facilities.</p>
            </div>
            <div className="text-center">
              <TrendingUp className="mx-auto text-brand-600 mb-3" size={32} />
              <h3 className="font-semibold mb-1">Transparent Pricing</h3>
              <p className="text-sm text-gray-500">Clear budget breakdowns so there are no surprises later.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <h2 className="text-2xl font-bold mb-8 text-center">What Our Customers Say</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="card p-5">
              <p className="text-sm text-gray-600 italic mb-3">"{t.text}"</p>
              <p className="text-sm font-semibold text-gray-800">— {t.name}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
