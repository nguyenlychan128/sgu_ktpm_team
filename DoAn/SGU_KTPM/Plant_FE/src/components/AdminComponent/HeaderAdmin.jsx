import logo from "../../assets/icons/Logo.svg"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faUser } from "@fortawesome/free-regular-svg-icons"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
export default function HeaderAdmin(){
    const [isOpen, setOpen] = useState(false);
    const { admin, logoutAdmin} = useAuth();
    const navigate = useNavigate();
    return(
        <>
            <header className="header">
                <div className="container">
                    <div className="header__top">
                        <a href="./"><img src={logo} alt="" className="logo"/></a>
                        {/* <!-- search, cart, sign up sign in --> */}
                        <div className="header__action">
                            <div className="user-action__group">
                                <div className="header__action-user" onClick={() => {setOpen((prev)=>!prev)}}>
                                    { admin ? (<img src="/imgs/avartar.png" alt="avartar" className="avartar-user"/>) : (<FontAwesomeIcon icon={faUser} className="header__action-icon" />)}
                                </div>
                                <ul className={`dropdown-menu ${isOpen ? "open" : undefined}`}>
                                    { admin ? (<>
                                        <li className="dropdown-menu__item"><Link to="/admin" className="dropdown-menu__link" onClick={() => {logoutAdmin()}}>Log out</Link></li>
                                    </>)
                                    :(<>
                                        <li className="dropdown-menu__item"><Link to="/admin" className="dropdown-menu__link">Login</Link></li>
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