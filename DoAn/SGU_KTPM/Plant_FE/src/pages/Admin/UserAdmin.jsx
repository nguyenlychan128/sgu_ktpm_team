import { adminFetch } from "../../services/api";
import AdminSidebar from "../../components/AdminComponent/AdminSidebar"
import HeaderAdmin from "../../components/AdminComponent/HeaderAdmin"
import Pagination from "../../components/MainContent/Pagination";
import { useState, useEffect } from "react";
export default function UserAdmin(){
    const apiUrl = import.meta.env.VITE_API_URL;
    const [plants, setPlants] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const productsPerPage = 5;
    useEffect(() => {
            adminFetch(`${apiUrl}/user`,{headers: {
                "ngrok-skip-browser-warning": "true",
            },})
            .then(res => res.json())
            .then(data => setPlants(data))
            .catch(err => console.error(err));
        }, []);
    
    const totalPages = Math.ceil(plants.length / productsPerPage);
    const startIndex = (currentPage - 1) * productsPerPage;
    const currentProducts = plants.slice(startIndex, startIndex + productsPerPage);
    return(
        <>
            <HeaderAdmin></HeaderAdmin>
            <main className="admin__main">
                <AdminSidebar page="user"></AdminSidebar>
                <section className="admin__content">
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr>
                                <th style={thStyle}>ID</th>
                                <th style={thStyle}>Name</th>
                                <th style={thStyle}>Email</th>
                                <th style={thStyle}>Role</th>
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
                                <tr key={p.UserID} style={trStyle}>
                                    <td style={tdStyle}>{p.UserID}</td>
                                    <td style={tdStyle}>{p.Name}</td>
                                    <td style={tdStyle}>{p.Email}</td>
                                    <td style={tdStyle}>{p.Role}</td>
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