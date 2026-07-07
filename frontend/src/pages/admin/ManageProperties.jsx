import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Pencil, Trash2, PlusCircle } from "lucide-react";
import api from "../../services/api";
import { formatPrice } from "../../utils/format";

const ManageProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProperties = async () => {
    try {
      const { data } = await api.get("/properties?limit=100");
      setProperties(data.properties);
    } catch (err) {
      toast.error("Could not load properties");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProperties(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this property permanently?")) return;
    try {
      await api.delete(`/properties/${id}`);
      setProperties(properties.filter((p) => p._id !== id));
      toast.success("Property deleted");
    } catch (err) {
      toast.error("Could not delete property");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Manage Properties</h1>
        <Link to="/admin/properties/new" className="btn-primary flex items-center gap-2 text-sm">
          <PlusCircle size={16} /> Add Property
        </Link>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="p-3">Title</th>
              <th className="p-3">City</th>
              <th className="p-3">Price</th>
              <th className="p-3">BHK</th>
              <th className="p-3">Views</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={6} className="p-6 text-center text-gray-400">Loading...</td></tr>
            ) : properties.length === 0 ? (
              <tr><td colSpan={6} className="p-6 text-center text-gray-400">No properties yet.</td></tr>
            ) : (
              properties.map((p) => (
                <tr key={p._id}>
                  <td className="p-3 font-medium">{p.title}</td>
                  <td className="p-3">{p.city}</td>
                  <td className="p-3">{formatPrice(p.price)}</td>
                  <td className="p-3">{p.bedrooms} BHK</td>
                  <td className="p-3">{p.views}</td>
                  <td className="p-3">
                    <div className="flex justify-end gap-3">
                      <Link to={`/admin/properties/${p._id}/edit`} className="text-brand-600 hover:text-brand-700"><Pencil size={16} /></Link>
                      <button onClick={() => handleDelete(p._id)} className="text-red-500 hover:text-red-600"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageProperties;
