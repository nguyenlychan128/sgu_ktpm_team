import { adminFetch } from "../../services/api";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import HeaderAdmin from "../../components/AdminComponent/HeaderAdmin";
import AdminSidebar from "../../components/AdminComponent/AdminSidebar";

export default function EditProduct() {
  const apiUrl = import.meta.env.VITE_API_URL;
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    pName: "",
    pPrice: "",
    pDesc: "",
    categoryId: "",
    ImgURL: "", // sẽ dùng để hiển thị preview
  });

  const [categories, setCategories] = useState([]);
  const [preview, setPreview] = useState(""); // hiển thị ảnh preview
  const [error, setError] = useState("");

  // Load product detail
  useEffect(() => {
    adminFetch(`${apiUrl}/product/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setForm({
          pName: data.pName,
          pPrice: data.pPrice,
          pDesc: data.pDesc,
          categoryId: data.CategoryID,
          ImgURL: data.ImgURL,
        });
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load product");
      });
  }, [id]);

  // Load categories
  useEffect(() => {
    adminFetch(`${apiUrl}/category`)
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.error(err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // hiển thị preview ảnh mới ngay
      setPreview(URL.createObjectURL(file));
      // chỉ lấy tên file + đuôi
      setForm((prev) => ({ ...prev, newImage: file })); // lưu file vào state
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.pName || !form.pPrice || !form.categoryId) {
      setError("Name, Price, and Category are required");
      return;
    }

    // Tạo FormData gửi sang backend
    const formData = new FormData();
    formData.append("pName", form.pName);
    formData.append("pPrice", form.pPrice);
    formData.append("pDesc", form.pDesc);
    formData.append("CategoryID", form.categoryId);

    // Nếu chọn ảnh mới thì gửi file, nếu không thì gửi tên ảnh cũ
    if (form.newImage) {
      formData.append("image", form.newImage);
    } else {
      formData.append("ImgURL", form.ImgURL);
    }

    // Gửi PUT để update sản phẩm
    try {
      await adminFetch(`${apiUrl}/product/${id}`, {
        method: "PUT",
        body: formData,
      });
      alert("Product updated successfully!");
      navigate("/productAdmin");
    } catch (err) {
      console.error(err);
      setError("Update failed");
    }
  };

  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <>
      <HeaderAdmin />
      <main className="admin__main">
       <AdminSidebar page="product"></AdminSidebar>
        <section className="admin__content">
          <h2>Edit Product</h2>
          <form onSubmit={handleSubmit} style={{ maxWidth: "500px" }}>
            <div style={{ marginBottom: "10px" }}>
              <label>Name:</label>
              <input
                type="text"
                name="pName"
                value={form.pName}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: "10px" }}>
              <label>Price:</label>
              <input
                type="number"
                name="pPrice"
                value={form.pPrice}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: "10px" }}>
              <label>Image:</label>
              <input type="file" onChange={handleFileChange} style={{ display: "block", marginTop: "4px" }} />
              {preview && (
                <img
                  src={preview}
                  alt="Preview"
                  style={{
                    width: "100px",
                    height: "100px",
                    marginTop: "6px",
                    objectFit: "cover",
                    borderRadius: "4px",
                    border: "1px solid #ccc",
                  }}
                />
              )}
            </div>

            <div style={{ marginBottom: "10px" }}>
              <label>Description:</label>
              <textarea
                name="pDesc"
                value={form.pDesc}
                onChange={handleChange}
                style={{ ...inputStyle, height: "80px" }}
              />
            </div>

            <div style={{ marginBottom: "10px" }}>
              <label>Category:</label>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                style={inputStyle}
              >
                <option value="">-- Select Category --</option>
                {categories.map((c) => (
                  <option key={c.CategoryID} value={c.CategoryID}>
                    {c.CategoryName}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" style={buttonStyle}>
              Update Product
            </button>
          </form>
        </section>
      </main>
    </>
  );
}

const inputStyle = {
  width: "100%",
  padding: "6px 8px",
  marginTop: "4px",
  boxSizing: "border-box",
};

const buttonStyle = {
  padding: "6px 12px",
  cursor: "pointer",
  borderRadius: "4px",
  border: "1px solid #888",
  background: "#eee",
};
