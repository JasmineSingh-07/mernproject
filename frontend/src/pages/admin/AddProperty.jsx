import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";
import PropertyForm from "../../components/PropertyForm";

const AddProperty = () => {
  const navigate = useNavigate();

  const handleSubmit = async (payload) => {
    try {
      await api.post("/properties", payload);
      toast.success("Property added successfully");
      navigate("/admin/properties");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add property");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">Add New Property</h1>
      <PropertyForm onSubmit={handleSubmit} submitLabel="Add Property" />
    </div>
  );
};

export default AddProperty;
