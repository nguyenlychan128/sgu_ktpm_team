import ProductItem from "./ProductItem"
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
export default function Plants(){
    const apiUrl = import.meta.env.VITE_API_URL;
    const [plants, setPlants] = useState([]);

    // Xai cong local
    useEffect(() => {
        fetch(`${apiUrl}/product?page=1&limit=8`,{headers: {
        "ngrok-skip-browser-warning": "true",
        },})
        .then(res => res.json())
        .then(data => setPlants(data.data))
        .catch(err => console.error(err));
    }, []);

    return(
        <>
            <section className="Plants">
                <div className="container">
                    <section className="plant__row">
                        <h2 className="section__heading">
                            <strong>Hottest</strong> Plants
                        </h2>
                        <Link to="/shop" className="shop-all">SHOP ALL</Link>
                    </section>
                    <div className="plant__wrapped">
                        {plants.map(p => (<ProductItem key={p.pId} id={p.pId} name={p.pName} desc={p.pDesc} img={p.ImgURL} price={p.pPrice}></ProductItem>))}
                    </div>
                </div>
            </section>
        </>
    )
}