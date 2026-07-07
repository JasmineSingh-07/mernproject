import { Home, Mail, Phone, MapPin } from "lucide-react";

const Footer = () => (
  <footer className="bg-gray-900 text-gray-300 mt-16">
    <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
      <div>
        <div className="flex items-center gap-2 text-white font-bold text-lg mb-2">
          <Home size={20} /> EstateMatch
        </div>
        <p className="text-sm text-gray-400">
          Smarter property recommendations, matched to your budget, location and lifestyle.
        </p>
      </div>
      <div>
        <h4 className="text-white font-semibold mb-2">Quick Links</h4>
        <ul className="text-sm space-y-1 text-gray-400">
          <li>Search Properties</li>
          <li>Get Recommendations</li>
          <li>My Wishlist</li>
        </ul>
      </div>
      <div>
        <h4 className="text-white font-semibold mb-2">Contact</h4>
        <ul className="text-sm space-y-2 text-gray-400">
          <li className="flex items-center gap-2"><Mail size={14} /> support@estatematch.com</li>
          <li className="flex items-center gap-2"><Phone size={14} /> +91 98765 43210</li>
          <li className="flex items-center gap-2"><MapPin size={14} /> New Delhi, India</li>
        </ul>
      </div>
    </div>
    <div className="text-center text-xs text-gray-500 border-t border-gray-800 py-4">
      © {new Date().getFullYear()} EstateMatch. Built as a CV project with the MERN stack.
    </div>
  </footer>
);

export default Footer;
