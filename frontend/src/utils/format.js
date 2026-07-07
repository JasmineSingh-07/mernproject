// Formats a number of rupees into a readable Lakh/Crore string, e.g. 7200000 -> "₹72 Lakhs"
export const formatPrice = (price) => {
  if (price >= 10000000) {
    return `₹${(price / 10000000).toFixed(2).replace(/\.00$/, "")} Cr`;
  }
  if (price >= 100000) {
    return `₹${(price / 100000).toFixed(2).replace(/\.00$/, "")} Lakhs`;
  }
  return `₹${price.toLocaleString("en-IN")}`;
};
