import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faYoutube } from "@fortawesome/free-brands-svg-icons"
import { faFacebookF } from "@fortawesome/free-brands-svg-icons"
import { faTwitter } from "@fortawesome/free-brands-svg-icons"
import { faInstagram } from "@fortawesome/free-brands-svg-icons"
import { faLinkedinIn } from "@fortawesome/free-brands-svg-icons"
export default function Footer({color = "#fff"}){
    return(
    <>
        <footer className="footer" style={{backgroundColor: color}}>
            <div className="container">
                <div className="footer__row">
                    <ul className="footer__info">
                        <li className="footer__item"><a href="#!" className="footer__link">Products</a></li>
                        <li className="footer__item"><a href="#!" className="footer__link">Returns</a></li>
                        <li className="footer__item"><a href="#!" className="footer__link">FAQ</a></li>
                        <li className="footer__item"><a href="#!" className="footer__link">Shipping</a></li>
                        <li className="footer__item"><a href="#!" className="footer__link">About us</a></li>
                        <li className="footer__item"><a href="#!" className="footer__link">Contact us</a></li>
                    </ul>
                    <ul className="footer__social">
                        <li className="footer__item"><a href="#!" className="footer__link"><FontAwesomeIcon icon={faYoutube} /></a></li>
                        <li className="footer__item"><a href="#!" className="footer__link"><FontAwesomeIcon icon={faFacebookF} /></a></li>
                        <li className="footer__item"><a href="#!" className="footer__link"><FontAwesomeIcon icon={faTwitter} /></a></li>
                        <li className="footer__item"><a href="#!" className="footer__link"><FontAwesomeIcon icon={faInstagram} /></a></li>
                        <li className="footer__item"><a href="#!" className="footer__link"><FontAwesomeIcon icon={faLinkedinIn} /></a></li>
                    </ul>
                </div>
            </div>
            <p className="footer__copyright">
                    Copyright Green thumb. All Rights Reserved
            </p>
        </footer>
    </>)
}