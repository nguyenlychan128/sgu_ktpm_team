import { customerFetch } from "../services/api";
import Header from "../components/Header"
import Footer from "../components/Footer"
import Pagination from "../components/MainContent/Pagination";
import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
export default function Order(){
    const apiUrl = import.meta.env.VITE_API_URL;
    const { customer } = useAuth();
    const [modal, setOpenModal] = useState("");
    const [plants, setPlants] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [statusOrder, setStatusOrder] = useState("All");
    const limit = 2;

    const fetchProducts = async () => {
            console.log(statusOrder);
            try {
                // console.log(customer.token);
                const params = new URLSearchParams({
                    status: statusOrder,
                    page: currentPage,
                    limit,
                });
                const res = await customerFetch(`${apiUrl}/orders/my-orders?${params}`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${customer.token}` // gắn token từ login
                    },
                });
                
    
                if (!res.ok) throw new Error("Failed to fetch products");
                const data = await res.json();
                // console.log(data);
                setPlants(data.data);
                setTotalPages(data.totalPages || 1);
            } catch (err) {
                console.error("Error fetching products:", err);
            }
        };
    
        useEffect(() => {
            fetchProducts();
        }, [statusOrder, currentPage]);

        const handleCancel = (orderId, newStatus = "Cancel") => {
            customerFetch(`${apiUrl}/orders/update-status/${orderId}`, {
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
                fetchProducts();
                setOpenModal(null);
            })
            .catch((err) => console.error(err));
        }

        const handleCancelClick = (order) => {
            setSelectedOrder(order);    // lưu order hiện tại (bao gồm OrderID, Status, ...)
            setOpenModal("Cancel");     // mở modal
        };

        const getOrderDetail = async (orderId) => {
        try {
            const res = await customerFetch(`${apiUrl}/orders/order-detail/${orderId}`, {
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
            setSelectedOrder(data); // 🔹 Cập nhật vào state
            // console.log("Order Detail:", data);
            setOpenModal("View");
        } catch (err) {
            console.error("Error fetching order detail:", err);
        }
    };
    return(
        <>
            <Header></Header>
            <main className="main">
                <section className="my-order">
                    <div className="container">
                        <div className="my-order__wrapped">
                            <div className="my-order__top">
                                <div className="my-order__top--left">
                                    <button className={`my-order__btn ${statusOrder === "All" ? "active" : undefined}`} onClick={() => {setStatusOrder("All")}}>All</button>
                                    <button className={`my-order__btn ${statusOrder === "Pending" ? "active" : undefined}`} onClick={() => {setStatusOrder("Pending")}}>Pending</button>
                                    <button className={`my-order__btn ${statusOrder === "Confirm" ? "active" : undefined}`} onClick={() => {setStatusOrder("Confirm")}}>Confirm</button>
                                    <button className={`my-order__btn ${statusOrder === "Delivering" ? "active" : undefined}`} onClick={() => {setStatusOrder("Delivering")}}>Delivering</button>
                                    <button className={`my-order__btn ${statusOrder === "Delivered" ? "active" : undefined}`} onClick={() => {setStatusOrder("Delivered")}}>Delivered</button>
                                    <button className={`my-order__btn ${statusOrder === "Cancel" ? "active" : undefined}`} onClick={() => {setStatusOrder("Cancel")}}>Cancel</button>
                                </div>
                            </div>
                            <div className="my-order__list">
                                {plants.length === 0 ? (<figure className="empty-cart__wrap">
                                <img src="/imgs/empty-cart.png" alt="" className="empty-cart" />
                            </figure>) : (
                                    plants.map((p) =>  <div key={p.OrderID} className="my-order__item">
                                    <div className="my-order__item-top">
                                        <div className="my-order__item-top--left">
                                            <span className={`my-order__item-status ${p.Status.toLowerCase()}`}>{p.Status}</span>
                                            <span className="my-order__item-date">{p.OrderDate}</span>
                                        </div>
                                        {p.Status === "Pending" && ( <button className="my-order__item-cancel" onClick={() => {handleCancelClick(p)}}>Cancel Order</button>)}
                                    </div>
                                    <div className="my-order__content">
                                        {/* <img className="my-order__item-img" src="/src/assets/imgs/bonsai.jpg"></img> */}
                                        <div className="my-order__item-info">
                                            <p className="my-order__item-id">Order ID: {p.OrderID}</p>
                                            <p className="my-order__item-name">Customer Name: {p.CustomerName}</p>
                                            <p className="my-order__item-total">${p.TotalAmount}</p>
                                        </div>
                                        <button className="my-oder__item-detail" onClick={() => {getOrderDetail(p.OrderID)}}>View</button>
                                    </div>
                                </div> )
                                )}
                               
                            </div>
                            {/* Pagination */}
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={setCurrentPage}
                            />
                        </div>
                    </div>
                </section>
                {modal === "Cancel" && (
                    <div className="modal__overlay" >
                        <div className="modal__box">
                            <div className="modal__message"><p>Are you sure want to cancel the order?</p></div>
                            <button className="btn modal__btn--cancel" onClick={() => {setOpenModal(null)}} >Cancel</button>
                            <button className="btn modal__btn--delete" onClick={() => {handleCancel(selectedOrder.OrderID)}}>Sure</button>
                        </div>
                    </div>
                )}
                {modal === "View" && (
                    <div className="modal__overlay" >
                        <div className="modal__box">
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr>
                                        <th style={thStyle}>ID</th>
                                        <th style={thStyle}>Product ID</th>
                                        <th style={thStyle}>Product Img</th>
                                        <th style={thStyle}>Quantity</th>
                                        <th style={thStyle}>UnitPrice</th>
                                        <th style={thStyle}>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedOrder.map((o) => (
                                        <tr key={o.OrderDetailID}>
                                            <td style={tdStyle}>{o.OrderDetailID}</td>
                                            <td style={tdStyle}>{o.ProductID}</td>
                                            <td style={tdStyle}><img src={`${apiUrl}/uploads/${o.ImgURL}`} alt={o.pName} style={{ width: "50px", height: "50px", objectFit: "cover" }} /></td>
                                            <td style={tdStyle}>{o.Quantity}</td>
                                            <td style={tdStyle}>{o.UnitPrice}</td>
                                            <td style={tdStyle}>${o.SubTotal}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <button className="btn modal__btn--cancel" onClick={() => {setOpenModal(null)}} >Cancel</button>
                        </div>
                    </div>
                )}
            </main>
            <Footer color="#E8EDDE"></Footer>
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