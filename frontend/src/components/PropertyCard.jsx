import { Link } from "react-router-dom";
import { MapPin, BedDouble, Ruler, Heart } from "lucide-react";
import { formatPrice } from "../utils/format";

// Reusable card used across Search, Recommendations, Wishlist and Home pages.
const PropertyCard = ({ property, onWishlistToggle, isWishlisted }) => {
  const { _id, title, price, city, location, bedrooms, area, images, matchScore } = property;

  return (
    <div className="card overflow-hidden flex flex-col">
      <div className="relative h-44 bg-gray-100">
        <img
          src={images?.[0]}
          alt={title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        {typeof matchScore === "number" && (
          <span className="absolute top-2 left-2 bg-brand-600 text-white text-xs font-semibold px-2 py-1 rounded-full">
            {matchScore}% Match
          </span>
        )}
        {onWishlistToggle && (
          <button
            onClick={() => onWishlistToggle(_id)}
            className="absolute top-2 right-2 bg-white/90 rounded-full p-1.5 hover:bg-white"
            aria-label="Toggle wishlist"
          >
            <Heart size={16} className={isWishlisted ? "fill-red-500 text-red-500" : "text-gray-500"} />
          </button>
        )}
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="font-semibold text-gray-800 truncate">{title}</h3>
        <p className="text-brand-600 font-bold">{formatPrice(price)}</p>
        <p className="flex items-center gap-1 text-sm text-gray-500">
          <MapPin size={14} /> {location}, {city}
        </p>
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1"><BedDouble size={14} /> {bedrooms} BHK</span>
          <span className="flex items-center gap-1"><Ruler size={14} /> {area} sqft</span>
        </div>

        <Link to={`/properties/${_id}`} className="btn-primary text-center text-sm mt-auto">
          View Details
        </Link>
      </div>
    </div>
  );
};

export default PropertyCard;
