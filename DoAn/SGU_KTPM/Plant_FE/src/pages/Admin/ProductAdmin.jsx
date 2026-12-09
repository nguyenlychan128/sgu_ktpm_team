import { adminFetch } from "../../services/api";
import HeaderAdmin from "../../components/AdminComponent/HeaderAdmin";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Pagination from "../../components/MainContent/Pagination";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/AdminComponent/AdminSidebar";
export default function ProductAdmin(){
    const apiUrl = import.meta.env.VITE_API_URL;
    const [plants, setPlants] = useState([]);
    const [modal, setOpenModal] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 5;
    const navigate = useNavigate();

    const fetchProducts = async () => {
        try {
            const params = new URLSearchParams({
                page: currentPage,
                limit,
            });
            const res = await adminFetch(`${apiUrl}/product/all?${params}`,{headers: {
                "ngrok-skip-browser-warning": "true",
            },});

            if (!res.ok) throw new Error("Failed to fetch products");
            const data = await res.json();
            setPlants(data.data || []);
            setTotalPages(data.totalPages || 1);
        } catch (err) {
            console.error("Error fetching products:", err);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [currentPage]);
    

    // console.log(plants);
    const handleDelete = async (pId, isBuy) => {
        console.log(pId, isBuy);
        try {
            let res;
            if (isBuy === false) {
            // Nếu chưa bán -> xóa khỏi DB
            res = await adminFetch(`${apiUrl}/product/${pId}`, {
                method: "DELETE",
                headers: { "ngrok-skip-browser-warning": "true" },
            });
            } else {
            // Nếu đã bán -> set isDelete = 1
            res = await adminFetch(`${apiUrl}/product/${pId}/soft`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
            });
            }

            const data = await res.json();
            alert(data.message);
            setOpenModal(null);

            // Cập nhật lại list
            setPlants((prev) => prev.filter((p) => p.pId !== pId));
        } catch (err) {
            console.error("❌ Delete error:", err);
        }
    };

    return(
        <>
            <HeaderAdmin/>
            <main className="admin__main">
                <AdminSidebar page="product"></AdminSidebar>
                <section className="admin__content">
                    <Link to="/productAdmin/addProduct" className="btn btn__add-product">Add product</Link>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr>
                            <th style={thStyle}>ID</th>
                            <th style={thStyle}>Image</th>
                            <th style={thStyle}>Name</th>
                            <th style={thStyle}>Price</th>
                            <th style={thStyle}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {plants.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ textAlign: "center", padding: "10px" }}>
                                No products
                                </td>
                            </tr>
                            ) : (
                            plants.map((p) => (
                                <tr key={p.pId} style={trStyle}>
                                    <td style={tdStyle}>{p.pId}</td>
                                    <td style={tdStyle}>
                                        <img src={`${apiUrl}/uploads/${p.ImgURL}`} alt={p.pName} style={{ width: "50px", height: "50px", objectFit: "cover" }} />
                                    </td>
                                    <td style={tdStyle}>{p.pName}</td>
                                    <td style={tdStyle}>${p.pPrice}</td>
                                    <td style={tdStyle}>
                                        <button onClick={() => {navigate(`/productAdmin/edit/${p.pId}`)}} style={buttonStyle}>
                                        Edit
                                        </button>
                                        <button onClick={() => setOpenModal(p)}  style={{ ...buttonStyle, marginLeft: "5px" }}>
                                        Delete
                                        </button>
                                    </td>
                                </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                    />
                </section>
                {modal && (
                    <div className="modal__overlay" >
                        <div className="modal__box">
                            <div className="modal__message"><p>Are you sure want to delete?</p></div>
                            <button className="btn modal__btn--cancel" onClick={() => {setOpenModal(null)}} >Cancel</button>
                            <button className="btn modal__btn--delete" onClick={() => handleDelete(modal.pId,modal.IsBuy)}>Delete</button>
                        </div>
                    </div>
                )}
            </main>
        </>
    )
}

// Styles
const thStyle = {
  border: "1px solid #ccc",
  padding: "8px",
  background: "#f4f4f4",
  textAlign: "left",
};

const tdStyle = {
  border: "1px solid #ccc",
  padding: "8px",
};

const trStyle = {
  background: "#fff",
};

const buttonStyle = {
  padding: "4px 8px",
  cursor: "pointer",
  border: "1px solid #888",
  borderRadius: "4px",
  background: "#eee",
};