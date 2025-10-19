import { Link } from "react-router-dom"
export default function AdminSidebar({page}){
    return(
        <>
            <section className="admin__sidebar">
                <div className="admin__navigation">
                    <ul className="admin__menu-list">
                        <li className="admin__menu-item"><Link to="/productAdmin" className={`admin__menu-link ${page === "product" ? "active" : undefined}`}>Product</Link></li>
                        <li className="admin__menu-item"><Link to="/userAdmin" className={`admin__menu-link ${page === "user" ? "active" : undefined}`}>User</Link></li>
                        <li className="admin__menu-item"><Link to="/ordersAdmin" className={`admin__menu-link ${page === "order" ? "active" : undefined}`}>Order</Link></li>
                        <li className="admin__menu-item"><Link to="/inventoryAdmin" className={`admin__menu-link ${page === "inventory" ? "active" : undefined}`}>Inventory</Link></li>
                    </ul>
                </div>
            </section>
        </>
    )
}