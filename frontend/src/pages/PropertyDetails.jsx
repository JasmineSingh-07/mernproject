import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  MapPin, BedDouble, Bath, Ruler, Building2, CalendarCheck, Phone,
  Check, X as XIcon, Heart, ChevronLeft, ChevronRight,
} from "lucide-react";
import api from "../services/api";
import { formatPrice } from "../utils/format";
import { useAuth } from "../context/AuthContext";

const amenityLabels = {
  lift: "Lift",
  swimmingPool: "Swimming Pool",
  gym: "Gym",
  security: "Security",
  garden: "Garden",
  petFriendly: "Pet Friendly",
  schoolNearby: "School Nearby",
  hospitalNearby: "Hospital Nearby",
  metroNearby: "Metro Nearby",
};

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get(`/properties/${id}`);
        setProperty(data);
        if (user) {
          const wl = await api.get("/wishlist");
          setWishlist(wl.data.map((w) => w._id));
        }
      } catch (err) {
        toast.error("Property not found");
        navigate("/search");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const isWishlisted = wishlist.includes(id);

  const toggleWishlist = async () => {
    if (!user) {
      toast.error("Please login to save properties");
      return navigate("/login");
    }
    try {
      if (isWishlisted) {
        await api.delete(`/wishlist/${id}`);
        setWishlist(wishlist.filter((w) => w !== id));
        toast.success("Removed from wishlist");
      } else {
        await api.post("/wishlist", { propertyId: id });
        setWishlist([...wishlist, id]);
        toast.success("Added to wishlist");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  if (loading) return <div className="max-w-6xl mx-auto px-4 py-20 text-center text-gray-400">Loading...</div>;
  if (!property) return null;

  const { title, description, price, city, location, address, bedrooms, bathrooms, area, propertyType, builder, parking, availability, images, amenities } = property;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Image Gallery */}
      <div className="relative rounded-xl overflow-hidden h-96 bg-gray-100 mb-4">
        <img src={images?.[activeImage]} alt={title} className="w-full h-full object-cover" />
        {images?.length > 1 && (
          <>
            <button
              onClick={() => setActiveImage((activeImage - 1 + images.length) % images.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-2"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => setActiveImage((activeImage + 1) % images.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-2"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}
        <button
          onClick={toggleWishlist}
          className="absolute top-3 right-3 bg-white/90 rounded-full p-2 hover:bg-white"
        >
          <Heart size={20} className={isWishlisted ? "fill-red-500 text-red-500" : "text-gray-600"} />
        </button>
      </div>

      {images?.length > 1 && (
        <div className="flex gap-2 mb-8 overflow-x-auto">
          {images.map((img, i) => (
            <img
              key={i} src={img} onClick={() => setActiveImage(i)}
              className={`w-20 h-14 object-cover rounded-md cursor-pointer border-2 ${activeImage === i ? "border-brand-600" : "border-transparent"}`}
              alt={`thumbnail-${i}`}
            />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="flex items-center gap-1 text-gray-500 mt-1"><MapPin size={16} /> {address}</p>
          </div>

          <p className="text-3xl font-bold text-brand-600">{formatPrice(price)}</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="card p-4 text-center">
              <BedDouble className="mx-auto text-brand-600 mb-1" size={20} />
              <p className="text-sm font-medium">{bedrooms} BHK</p>
            </div>
            <div className="card p-4 text-center">
              <Bath className="mx-auto text-brand-600 mb-1" size={20} />
              <p className="text-sm font-medium">{bathrooms} Bath</p>
            </div>
            <div className="card p-4 text-center">
              <Ruler className="mx-auto text-brand-600 mb-1" size={20} />
              <p className="text-sm font-medium">{area} sqft</p>
            </div>
            <div className="card p-4 text-center">
              <Building2 className="mx-auto text-brand-600 mb-1" size={20} />
              <p className="text-sm font-medium">{propertyType}</p>
            </div>
          </div>

          <div>
            <h2 className="font-semibold text-lg mb-2">Description</h2>
            <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
          </div>

          <div>
            <h2 className="font-semibold text-lg mb-3">Amenities</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {Object.entries(amenityLabels).map(([key, label]) => (
                <div key={key} className="flex items-center gap-2 text-sm text-gray-600">
                  {amenities?.[key] ? <Check size={16} className="text-green-500" /> : <XIcon size={16} className="text-gray-300" />}
                  {label}
                </div>
              ))}
              <div className="flex items-center gap-2 text-sm text-gray-600">
                {parking ? <Check size={16} className="text-green-500" /> : <XIcon size={16} className="text-gray-300" />}
                Parking
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="card p-5 h-fit space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Building2 size={16} /> Builder: <span className="font-medium">{builder}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <CalendarCheck size={16} /> Availability: <span className="font-medium">{availability}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MapPin size={16} /> {location}, {city}
          </div>
          <button className="btn-primary w-full flex items-center justify-center gap-2">
            <Phone size={16} /> Contact Builder
          </button>
          <button onClick={toggleWishlist} className="btn-secondary w-full flex items-center justify-center gap-2">
            <Heart size={16} className={isWishlisted ? "fill-red-500 text-red-500" : ""} />
            {isWishlisted ? "Remove from Wishlist" : "Save to Wishlist"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;
