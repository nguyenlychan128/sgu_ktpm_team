import { Link } from "react-router-dom";
export default function ProductItem({id, name,desc,img,price}){
    const apiUrl = import.meta.env.VITE_API_URL;
    return(
        <>
            <div className="plant__item">
                <Link to={`/product/${id}`}><img src={`${apiUrl}/uploads/${img}`} alt="" className="plant__img" /></Link>
                <p className="plant__name">{name}</p>
                <p className="plant__price">${price}</p>
                <p className="plant__desc">{desc}</p>
                <Link to={`/product/${id}`} className="btn plant__btn">Buy</Link>
            </div>
        </>
    )
}