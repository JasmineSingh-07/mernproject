import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";
import PropertyForm from "../../components/PropertyForm";

const EditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const { data } = await api.get(`/properties/${id}`);
        setProperty(data);
      } catch (err) {
        toast.error("Property not found");
        navigate("/admin/properties");
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id, navigate]);

  const handleSubmit = async (payload) => {
    try {
      await api.put(`/properties/${id}`, payload);
      toast.success("Property updated successfully");
      navigate("/admin/properties");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update property");
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-20 text-center text-gray-400">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">Edit Property</h1>
      <PropertyForm initialValues={property} onSubmit={handleSubmit} submitLabel="Update Property" />
    </div>
  );
};

export default EditProperty;
