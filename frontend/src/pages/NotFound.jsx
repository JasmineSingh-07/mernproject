import { Link } from "react-router-dom";
import { Home } from "lucide-react";

const NotFound = () => (
  <div className="max-w-md mx-auto px-4 py-24 text-center">
    <h1 className="text-6xl font-bold text-brand-600 mb-4">404</h1>
    <p className="text-gray-600 mb-6">The page you're looking for doesn't exist.</p>
    <Link to="/" className="btn-primary inline-flex items-center gap-2">
      <Home size={16} /> Back to Home
    </Link>
  </div>
);

export default NotFound;
