import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Heart } from "lucide-react";
import api from "../services/api";
import PropertyCard from "../components/PropertyCard";
import LoadingSkeleton from "../components/LoadingSkeleton";

const Wishlist = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    try {
      const { data } = await api.get("/wishlist");
      setItems(data);
    } catch (err) {
      toast.error("Could not load wishlist");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWishlist(); }, []);

  const handleRemove = async (propertyId) => {
    try {
      await api.delete(`/wishlist/${propertyId}`);
      setItems(items.filter((item) => item._id !== propertyId));
      toast.success("Removed from wishlist");
    } catch (err) {
      toast.error("Could not remove property");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Heart className="text-red-500" /> My Wishlist
      </h1>

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : items.length === 0 ? (
        <p className="text-gray-500 py-16 text-center">Your wishlist is empty. Start exploring properties to save your favorites.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((property) => (
            <PropertyCard
              key={property._id}
              property={property}
              onWishlistToggle={handleRemove}
              isWishlisted={true}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
