import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Users, Eye, IndianRupee, PlusCircle, Settings } from "lucide-react";
import api from "../../services/api";
import { formatPrice } from "../../utils/format";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [statsRes, usersRes] = await Promise.all([
          api.get("/properties/stats/summary"),
          api.get("/users"),
        ]);
        setStats({ ...statsRes.data, totalUsers: usersRes.data.length });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { label: "Total Properties", value: stats?.totalProperties ?? "-", icon: Building2 },
    { label: "Total Users", value: stats?.totalUsers ?? "-", icon: Users },
    { label: "Average Price", value: stats ? formatPrice(Math.round(stats.averagePrice)) : "-", icon: IndianRupee },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <div className="flex gap-3">
          <Link to="/admin/properties/new" className="btn-primary flex items-center gap-2 text-sm"><PlusCircle size={16} /> Add Property</Link>
          <Link to="/admin/properties" className="btn-secondary flex items-center gap-2 text-sm"><Settings size={16} /> Manage Properties</Link>
          <Link to="/admin/users" className="btn-secondary flex items-center gap-2 text-sm"><Users size={16} /> Manage Users</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card p-5 flex items-center gap-4">
            <div className="bg-brand-50 text-brand-600 p-3 rounded-full"><Icon size={22} /></div>
            <div>
              <p className="text-xl font-bold text-gray-800">{loading ? "..." : value}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <h2 className="font-semibold text-lg mb-4 flex items-center gap-2"><Eye size={18} /> Most Viewed Properties</h2>
        {loading ? (
          <p className="text-sm text-gray-400">Loading...</p>
        ) : stats?.mostViewed?.length ? (
          <div className="divide-y divide-gray-100">
            {stats.mostViewed.map((p) => (
              <div key={p._id} className="flex items-center justify-between py-3 text-sm">
                <span className="font-medium">{p.title}</span>
                <span className="text-gray-500">{p.city}, {p.location}</span>
                <span className="text-brand-600 font-semibold">{p.views} views</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">No data yet.</p>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
