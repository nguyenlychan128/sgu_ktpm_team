import { useCart } from "../../contexts/CartContext"

export default function CartItem({id,name,price,img,desc,qty}){
    const { increaseQty, decreaseQty, removeFromCart} = useCart();
    const apiUrl = import.meta.env.VITE_API_URL;
    return(
        <>
            <div className="cart__item">
                <div className="cart__item-content">
                    <img src={`${apiUrl}/uploads/${img}`} alt="" className="cart__item-img" />
                    <div className="cart__item-info">
                        <p className="cart__item-name">{name}</p>
                        <p className="cart__item-desc">{desc}</p>
                    </div>
                </div>
                <div className="cart__action-group">
                    <button className="cart__action cart__action--decrease" onClick={() => decreaseQty(id)} >-</button>
                    <p className="cart__item-qty">{qty}</p>
                    <button className="cart__action cart__action--increase" onClick={() => increaseQty(id)} >+</button>
                </div>
                <p className="cart__item-price">{price}</p>
                <div className="cart__item-group">
                    <p className="cart__item-amount">${qty * price}</p>
                    <button className="cart__action cart__action--delete"onClick={() => removeFromCart(id)} >X</button>
                </div>
            </div>
        </>
    )
}