import Header from "../components/Header"
import Footer from "../components/Footer"
import CartItem from "../components/MainContent/CartItem";
import { Link } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { useNavigate } from "react-router-dom"; // import hook navigate
import { useAuth } from "../contexts/AuthContext";
import { useModal } from "../contexts/ModalContext";
export default function Cart(){
    const apiUrl = import.meta.env.VITE_API_URL;
    const { cart, clearCart } = useCart();
    const navigate = useNavigate();
    const { customer } = useAuth();
    const { showModal } = useModal();
    
    // Tính tổng tiền
    const totalAmount = cart.reduce((acc, item) => {
        const price = Number(item.price) || 0;
        const qty = Number(item.quantity) || 0;
        return acc + price * qty;
    }, 0);

    const handleClick = async () => {
        if(customer){
            try {
                // Chuẩn bị payload gửi lên server
                const orderData = {
                    items: cart.map((item) => ({
                        productId: Number(item.id),
                        productName: item.name,      // đảm bảo FE có id sản phẩm
                        quantity: item.quantity,
                        unitPrice: item.price,
                    })),
                };
                // console.log(cart);
                // console.log(orderData);

                const res = await fetch(`${apiUrl}/inventory/stock`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "ngrok-skip-browser-warning": "true",
                    },
                    body: JSON.stringify(orderData)
                });

                const data = await res.json();

                if (res.ok) {
                    navigate("/checkout");
                } else {
                    showModal(data.msg);
                }
            } catch (err) {
                showModal("Server error, please try again!");
            }
            
        }else{
            showModal("You need to log in for checkout!", "/login");
        }
    }

    return(
        <>
            <Header/>
            <main className="main">
                <section className="cart">
                    <div className="container">
                        {cart.length === 0 ? (
                            <figure className="empty-cart__wrap">
                                <img src="/imgs/empty-cart.png" alt="" className="empty-cart" />
                            </figure>):(
                                    <>
                                        <div className="cart__top">
                                            <Link to="/shop" className="back-to-search">Back to search</Link>
                                            <h1 className="cart__heading">Shopping cart</h1>
                                            <button className="btn remove__cart" onClick={clearCart}>Clear cart</button>
                                        </div>
                        <div className="cart__row">
                            <div className="cart__list">
                                <div className="cart__list-top">
                                    <p className="cart__list-desc">Item</p>
                                    <p className="cart__list-desc">Quantity</p>
                                    <p className="cart__list-desc">Price</p>
                                    <p className="cart__list-desc">Amount</p>
                                </div>
                                <div className="cart__list-item">
                                    {cart.map((item) => (
                                        <CartItem 
                                        key={item.id} 
                                        id={item.id}
                                        name={item.name} 
                                        desc={item.desc} 
                                        img={item.img} 
                                        price={item.price}
                                        qty={item.quantity}></CartItem>
                                        ))
                                    }
                                </div>
                            </div>
                            <div className="cart__total">
                                <p className="cart__total-heading">Cart total</p>
                                <div className="cart__total-item">
                                    <p className="cart__total-title">Subtotal</p>
                                    <p>${totalAmount.toLocaleString()}</p>
                                </div>
                                <div className="cart__total-item">
                                    <p className="cart__total-title">Shipping:</p>
                                    <p>Free</p>
                                </div>
                                <div className="cart__total-item">
                                    <p className="cart__total-title">Total:</p>
                                    <p>${totalAmount.toLocaleString()}</p>
                                </div>
                                <button className="btn cart__checkout" onClick={handleClick}>Go to checkout</button>
                            </div>
                        </div> 
                        </>
                        )}
                    </div>
                </section>
            </main>
            <Footer/>
        </>
    )
}