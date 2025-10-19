import Header from "../components/Header"
import PageHeading from "../components/MainContent/PageHeading"
import Footer from "../components/Footer"
import Notification from "../components/MainContent/Notification"
import { useParams, Link } from "react-router-dom"
import { useState, useEffect } from "react"
import { useCart } from "../contexts/CartContext"
export default function ProductDetail(){
    const [message, setMessage] = useState("");
    const [notify, setNotify] = useState(0);
    const handleClick = () => {
        setMessage("Add to cart successfully!");
        setNotify(prev => prev + 1);
    };
    const { addToCart } = useCart();
    const {id} = useParams();
    const apiUrl = import.meta.env.VITE_API_URL;
    const [plants, setPlants] = useState([]);
    const [quantity, setQuantity] = useState(1);

    const handleChange = (e) => {
        let val = Number(e.target.value);
        if (val > 99) val = 99;
        if (val < 1) val = 1;
        setQuantity(val);
    }

    useEffect(() => {
        fetch(`${apiUrl}/product/${id}`,{headers: {
            "ngrok-skip-browser-warning": "true",
        },})
        .then(res => res.json())
        .then(data => setPlants(data))
        .catch(err => console.error(err));
    }, [id]);
    const name = plants.pName;
    const img = plants.ImgURL;
    const desc = plants.pDesc;
    const price = plants.pPrice;
    return(
        <>
            <Header/>
            <main  className="main">
                <PageHeading title="Plants" desc={plants.pName}></PageHeading>
                <section className="product-detail">
                    <div className="container">
                        <Link to="/shop" className="back-to-search">Back to search</Link>
                        <section className="productDt__row">
                            <div className="productDt__imgs">
                                <figure>
                                    <img src={`${apiUrl}/uploads/${plants.ImgURL}`} alt="" className="productDt__img" />
                                </figure>
                            </div>
                            <div className="productDt__content">
                                <h2 className="productDt__name">{plants.pName}</h2>
                                <p className="productDt__price">$ {plants.pPrice}</p>
                                <p className="productDt__desc">{plants.pDesc}</p>
                                {/* <div className="productDt__size-wrapped">
                                    <p className="productDt__size">Size</p>
                                    <div className="productDt__box">
                                        <span className="productDt__size-box">S</span>
                                        <span className="productDt__size-box">M</span>
                                        <span className="productDt__size-box productDt__size-box--disable">L</span>
                                    </div>
                                </div> */}
                                <div className="productDt__button-action">
                                    <button className="btn productDt__addToCart" onClick={() => {
                                            addToCart({ id, name, img, desc, price }, quantity, true);
                                            handleClick(); // nhớ () để gọi
                                        }}>ADD TO CART
                                    </button>
                                    <div className="productDt__qty-action">
                                        <button className="productDt__action"  onClick={() => setQuantity(q => Math.max(1, q - 1))}>-</button>
                                        <input type="number" className="productDt__qty" value={quantity} onChange={handleChange}/>
                                        <button className="productDt__action" onClick={() => setQuantity(q => q + 1)}>+</button>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </section>
                <Notification 
                    key={notify}
                    message={message} 
                    duration={1000} 
                    position="center" 
                />
            </main>
            <Footer color="#E8EDDE"/>
        </>
    )
}