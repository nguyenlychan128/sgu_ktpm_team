import { adminFetch } from "../../services/api";
import AdminSidebar from "../../components/AdminComponent/AdminSidebar"
import HeaderAdmin from "../../components/AdminComponent/HeaderAdmin"
import Pagination from "../../components/MainContent/Pagination";
import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
export default function OrdersAdmin(){
    const apiUrl = import.meta.env.VITE_API_URL;
    const { admin } = useAuth();
    const [modal, setOpenModal] = useState(false);
    const [plants, setPlants] = useState([]);
    const [orderDetail, setOrderDetail] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const productsPerPage = 5;
    useEffect(() => {
            adminFetch(`${apiUrl}/orders/all-orders`,{
                method: "GET",
                headers: {
                "ngrok-skip-browser-warning": "true"
            },})
            .then(res => res.json())
            .then(data => setPlants(data))
            .catch(err => console.error(err));
        }, []);
    
    const totalPages = Math.ceil(plants.length / productsPerPage);
    const startIndex = (currentPage - 1) * productsPerPage;
    const currentProducts = plants.slice(startIndex, startIndex + productsPerPage);


    const getNextStatuses = (current) => {
        switch (current) {
            case "Pending":
                return ["Confirm"];
            case "Confirm":
                return ["Delivering"];
            case "Delivering":
                return ["Delivered"];
            default:
                return [];
        }
    };

    const handleStatusChange = (orderId, newStatus) => {
        adminFetch(`${apiUrl}/orders/update-status/${orderId}`, {
            method: "PUT",
            headers: {
                "ngrok-skip-browser-warning": "true",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ status: newStatus }),
        })
            .then((res) => {
            if (!res.ok) throw new Error("Update failed");
            return res.json();
            })
            .then((data) => {
            // Cập nhật lại danh sách trong state
            setPlants((prev) =>
                prev.map((o) =>
                o.OrderID === orderId ? { ...o, Status: newStatus } : o
                )
            );
            })
            .catch((err) => console.error(err));
    };

    const getOrderDetail = async (orderId) => {
        try {
            const res = await adminFetch(`${apiUrl}/orders/order-detail/${orderId}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true"
            },
            });

            if (!res.ok) {
            throw new Error("Failed to fetch order details");
            }

            const data = await res.json();
            setOrderDetail(data); // 🔹 Cập nhật vào state
            // console.log("Order Detail:", data);
            setOpenModal(true);
        } catch (err) {
            console.error("Error fetching order detail:", err);
        }
    };
    return(
        <>
            <HeaderAdmin></HeaderAdmin>
            <main className="admin__main">
                <AdminSidebar page="order"></AdminSidebar>
                <section className="admin__content">
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr>
                                <th style={thStyle}>ID</th>
                                <th style={thStyle}>UserID</th>
                                <th style={thStyle}>Customer Name</th>
                                <th style={thStyle}>Phone</th>
                                <th style={thStyle}>Address</th>
                                <th style={thStyle}>Total</th>
                                <th style={thStyle}>Date</th>
                                <th style={thStyle}>Status</th>
                                <th style={thStyle}>Action</th>
                                <th style={thStyle}>Detail</th>
                            </tr>
                        </thead>
                        <tbody>
                            {plants.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ textAlign: "center", padding: "10px" }}>
                                No users
                                </td>
                            </tr>
                            ) : (
                            currentProducts.map((p) => (
                                <tr key={p.OrderID} style={trStyle}>
                                    <td style={tdStyle}>{p.OrderID}</td>
                                    <td style={tdStyle}>{p.UserID}</td>
                                    <td style={tdStyle}>{p.CustomerName}</td>
                                    <td style={tdStyle}>{p.PhoneNumber}</td>
                                    <td style={tdStyle}>{p.Address}</td>
                                    <td style={tdStyle}>{p.TotalAmount}</td>
                                    <td style={tdStyle}>{p.OrderDate}</td>
                                    <td style={tdStyle}>{p.Status}</td>
                                    <td style={tdStyle}>
                                        {p.Status === "Delivered" ? (
                                            <span>Completed</span>
                                        ) :  p.Status === "Cancel" ? (
                                            <span>Cancelled</span>
                                        ) : (
                                            <select
                                                onChange={(e) => handleStatusChange(p.OrderID, e.target.value)}
                                                value={p.Status}
                                            >
                                            <option value={p.Status} disabled>
                                                {p.Status}
                                            </option>
                                            {getNextStatuses(p.Status).map((st) => (
                                                <option key={st} value={st}>
                                                    {st}
                                                </option>
                                            ))}
                                            </select>
                                        )}
                                    </td>
                                    <td style={detail} onClick={() => {getOrderDetail(p.OrderID)}}>Detail</td>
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
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr>
                                        <th style={thStyle}>ID</th>
                                        <th style={thStyle}>Product ID</th>
                                        <th style={thStyle}>Quantity</th>
                                        <th style={thStyle}>UnitPrice</th>
                                        <th style={thStyle}>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orderDetail.map((o) => (
                                        <tr key={o.OrderDetailID}>
                                            <td style={tdStyle}>{o.OrderDetailID}</td>
                                            <td style={tdStyle}>{o.ProductID}</td>
                                            <td style={tdStyle}>{o.Quantity}</td>
                                            <td style={tdStyle}>{o.UnitPrice}</td>
                                            <td style={tdStyle}>${o.SubTotal}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {/* <div className="modal__message"><p>Are you sure want to delete?</p></div> */}
                            <button className="btn modal__btn--cancel" onClick={(prev) => {setOpenModal(!prev)}}>Close</button>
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

const detail = {
    border: "1px solid #ccc",
    padding: "8px",
    color: "#0665d2ff",
    cursor: "pointer"
}