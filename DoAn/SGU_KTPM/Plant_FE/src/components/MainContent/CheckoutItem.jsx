export default function CheckoutItem({img,name,desc,total}){
    const apiUrl = import.meta.env.VITE_API_URL;
    return(
        <>
            <div className="checkout-order-item">
                <img src={`${apiUrl}/uploads/${img}`} alt="" className="checkout-order-item__img" />
                <div className="checkout-order-item__info">
                    <p className="checkout-order-item__name">{name}</p>
                    <p className="checkout-order-item__desc">{desc}</p>
                </div>
                <p className="checkout-order-item__total">${total}</p>
            </div>
        </>
    )
}