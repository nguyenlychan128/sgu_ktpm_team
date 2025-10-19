import logo from "../assets/icons/Logo.svg"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faCartShopping } from "@fortawesome/free-solid-svg-icons"
import { faUser } from "@fortawesome/free-regular-svg-icons"

import { useState } from "react"

import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
export default function Header(){
    const [isOpen, setOpen] = useState(false);
    const { customer, logoutCustomer} = useAuth();
    const navigate = useNavigate();
    return(
        <>
            <header className="header">
                <div className="container">
                    <div className="header__top">
                        <a href="./"><img src={logo} alt="" className="logo"/></a>
                        {/* <!-- navbar --> */}
                        <nav className="navbar">
                            <ul className="navbar__list" id="navbar__list--pc">
                                <li className="navbar__item"><Link to="/" className="navbar__link navbar__link--active">Home</Link></li>
                                <li className="navbar__item"><Link to="/shop" className="navbar__link">Shop</Link></li>
                                <li className="navbar__item"><Link to="#" className="navbar__link">About us</Link></li>
                                <li className="navbar__item"><Link to="#" className="navbar__link">Contact us</Link></li>
                            </ul>
                        </nav>
                        {/* <!-- search, cart, sign up sign in --> */}
                        <div className="header__action">
                            <Link to="/cart" className="header__action-cart">
                                <FontAwesomeIcon icon={faCartShopping} className="header__action-icon" />
                                {/* <span className="header__action-qty">10</span> */}
                            </Link>
                            <div className="user-action__group">
                                <div className="header__action-user" onClick={() => {setOpen((prev)=>!prev)}}>
                                    { customer ? (<img src="/imgs/avartar.png" alt="avartar" className="avartar-user"/>) : (<FontAwesomeIcon icon={faUser} className="header__action-icon" />)}
                                </div>
                                <ul className={`dropdown-menu ${isOpen ? "open" : undefined}`}>
                                    { customer ? (<>
                                        <li className="dropdown-menu__item"><Link to="/order" className="dropdown-menu__link">Order</Link></li>
                                        <li className="dropdown-menu__item"><Link to="/history" className="dropdown-menu__link">History</Link></li>
                                        <li className="dropdown-menu__item"><Link to="/" className="dropdown-menu__link" onClick={() => {logoutCustomer()}}>Log out</Link></li>
                                    </>)
                                    :(<>
                                        <li className="dropdown-menu__item"><Link to="/login" className="dropdown-menu__link">Login</Link></li>
                                        <li className="dropdown-menu__item"><Link to="/register" className="dropdown-menu__link">Register</Link></li>
                                    </>)}
                                    
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </header>
        </>
    )
}