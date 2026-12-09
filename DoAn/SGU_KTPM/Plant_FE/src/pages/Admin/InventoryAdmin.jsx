import { adminFetch } from "../../services/api";
import HeaderAdmin from "../../components/AdminComponent/HeaderAdmin";
import Pagination from "../../components/MainContent/Pagination";
import AdminSidebar from "../../components/AdminComponent/AdminSidebar";
import { useState, useEffect } from "react";

export default function InventoryAdmin(){
    const apiUrl = import.meta.env.VITE_API_URL;
    const [plants, setPlants] = useState([]);
    const [modal, setOpenModal] = useState(null);
    const [availableProducts, setAvailableProducts] = useState([]);
    const [selectedProductId, setSelectedProductId] = useState("");
    const [quantity, setQuantity] = useState("");
    const [editItem, setEditItem] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const productsPerPage = 5;

    useEffect(() => {
           fetchInventory();
    }, []);

    const fetchInventory = async () => {
        const res = await adminFetch(`${apiUrl}/inventory`,{headers: {
                "ngrok-skip-browser-warning": "true",
            },});
        const data = await res.json();
        setPlants(data);
    }
    

    // console.log(plants);
    const handleDelete = async (inventoryId) => {
        console.log(inventoryId);
        try {
            let res;
            res = await adminFetch(`${apiUrl}/inventory/${inventoryId}`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json",  "ngrok-skip-browser-warning": "true" },
            });
            const data = await res.json();
            alert(data.message);
            setOpenModal(null);

            // Cập nhật lại list
            setPlants((prev) => prev.filter((p) => p.InventoryID !== inventoryId));
        } catch (err) {
            console.error("❌ Delete error:", err);
        }
    };

    const handleAdd = async () => {
        try {
            // Lấy tất cả sản phẩm
            const productRes = await adminFetch(`${apiUrl}/product/new-product`, {
                headers: { "ngrok-skip-browser-warning": "true" },
            });
            const newProducts = await productRes.json();

            if (newProducts.length === 0) {
                alert("All product already in inventory!");
                return;
            }

            setAvailableProducts(newProducts);
            setOpenModal("Add");
        } catch (err) {
            console.error(err);
        }
    };

    // Xử lý khi bấm xác nhận thêm
    const handleConfirmAdd = async () => {
        if (!selectedProductId || quantity <= 0) {
            alert("Invalid quantity");
            return;
        }

        try {
        const res = await adminFetch(`${apiUrl}/inventory/add`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true",
            },
            body: JSON.stringify({
                ProductID: selectedProductId,
                Quantity: quantity,
            }),
        });

        if (!res.ok) throw new Error("Add failed");

        alert("Add successful!");
        setOpenModal(null);
        setSelectedProductId("");
        setQuantity("");
        fetchInventory();
        } catch (err) {
            console.error("Error:", err);
        }
    };

    // ====== Sửa số lượng ======
  const handleEdit = (item) => {
    setEditItem(item);
    setOpenModal("Edit");
  };

  const handleConfirmEdit = async () => {
    if (quantity <= 0) return alert("Quantity must > 0");

    const res = await adminFetch(`${apiUrl}/inventory/${editItem.InventoryID}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify({ Quantity: quantity }),
    });
    if (!res.ok) return alert("Update fail!");
    alert("Update successful!");
    setOpenModal(null);
    setEditItem(null);
    setQuantity("");
    fetchInventory();
  };


    const totalPages = Math.ceil(plants.length / productsPerPage);
    const startIndex = (currentPage - 1) * productsPerPage;
    const currentProducts = plants.slice(startIndex, startIndex + productsPerPage);
    return(
        <>
            <HeaderAdmin/>
            <main className="admin__main">
                <AdminSidebar page="inventory"></AdminSidebar>
                <section className="admin__content">
                    <button className="btn btn__add-product" onClick={handleAdd}>Add inventory</button>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr>
                            <th style={thStyle}>ID</th>
                            <th style={thStyle}>Product ID</th>
                            <th style={thStyle}>Quantity</th>
                            <th style={thStyle}>Update Time</th>
                            <th style={thStyle}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {plants.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ textAlign: "center", padding: "10px" }}>
                                No items
                                </td>
                            </tr>
                            ) : (
                            currentProducts.map((p) => (
                                <tr key={p.InventoryID} style={trStyle}>
                                    <td style={tdStyle}>{p.InventoryID}</td>
                                    <td style={tdStyle}>{p.ProductID}</td>
                                    <td style={tdStyle}>{p.Quantity}</td>
                                    <td style={tdStyle}>{p.UpdateTime}</td>
                                    <td style={tdStyle}>
                                        <button onClick={() => {handleEdit(p)}} style={buttonStyle}>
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
                {(modal !== "Add" && modal !== null && modal !== "Edit") && (
                    <div className="modal__overlay" >
                        <div className="modal__box">
                            <div className="modal__message"><p>Are you sure want to delete?</p></div>
                            <button className="btn modal__btn--cancel" onClick={() => {setOpenModal(null)}} >Cancel</button>
                            <button className="btn modal__btn--delete" onClick={() => handleDelete(modal.InventoryID)}>Delete</button>
                        </div>
                    </div>
                )}
                {modal === "Add" && (
                    <div className="modal__overlay" >
                        <div className="modal__box">
                            <div className="modal__message"><p>Add inventory</p></div>
                            <label>Chọn sản phẩm: </label>
                            <select
                                value={selectedProductId}
                                onChange={(e) => setSelectedProductId(e.target.value)}
                            >
                                <option value="">-- Chọn sản phẩm --</option>
                                {availableProducts.map((p) => (
                                <option key={p.pId} value={p.pId}>
                                    {p.pName}
                                </option>
                                ))}
                            </select>
                            <div>
                                <label>Số lượng: </label>
                                <input
                                    type="number"
                                    min="1"
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                />
                            </div>
                            <button className="btn modal__btn--cancel" onClick={() => {setOpenModal(null); setQuantity("");}} >Cancel</button>
                            <button className="btn modal__btn--confirm" onClick={handleConfirmAdd}>Add</button>
                        </div>
                    </div>
                )}
                {modal === "Edit" && (
                    <div className="modal__overlay" >
                        <div className="modal__box">
                            <div className="modal__message"><p>Update quantity</p></div>
                            <label>Số lượng: </label>
                            <input
                                type="number"
                                min="1"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                            />
                            <button className="btn modal__btn--cancel" onClick={() => {setOpenModal(null); setQuantity("");}} >Cancel</button>
                            <button className="btn modal__btn--confirm" onClick={handleConfirmEdit}>Update</button>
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