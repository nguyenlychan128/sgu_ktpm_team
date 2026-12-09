import Header from "../components/Header"
import Footer from "../components/Footer"
import CheckoutItem from "../components/MainContent/CheckoutItem";
import { useState, useEffect } from "react";
import { useCart } from "../contexts/CartContext"
import { useModal } from "../contexts/ModalContext";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
export default function Checkout(){
    const apiUrl = import.meta.env.VITE_API_URL;
    const { showModal } = useModal();
    const [paymentMethod, setPaymentMethod] = useState("Card");
    const { cart, clearCart } = useCart();
    const { customer } = useAuth();
    const navigate = useNavigate();
    useEffect(() => {
        if (!customer) {
            navigate("/"); // redirect về home nếu chưa login
        }
    }, [customer, navigate]);
    const totalAmount = cart.reduce((acc, item) => {
        const price = Number(item.price) || 0;
        const qty = Number(item.quantity) || 0;
        return acc + price * qty;
    }, 0);

    const [form, setForm] = useState({
        name: "",
        phone: "",
        address: "",        
        expiration: "",
        cvv: "",
        cardNumber: "",
    });
    const [errors, setErrors] = useState({});

    const validateField = (name, value) => {
        let message = "";

        if (name === "name") {
            if (!value) {
                message = "Name is required";
            } else if (!/^[a-zA-Z\s]+$/.test(value)) {
                message = "Not contain special characters or numbers";
            }
        }

        if (name === "phone") {
            if (!value) {
                message = "Phone is required";
            } else if (!/^\d{10,11}$/.test(value)) {
                message = "Phone number must be 10-11 digits";
            }
        }

        if (name === "address") {
            if (!value) {
                message = "Address is required";
            } else if (value.length < 5) {
                message = "Address must be at least 5 characters";
            }
        }

        if (paymentMethod === "Card") {
            if (name === "expiration") {
                if (!value) {
                    message = "Expiration date is required";
                } else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) {
                    message = "Date must be in MM/YY format";
                }
            }

            if (name === "cvv") {
                if (!value) {
                    message = "CVV is required";
                } else if (!/^\d{3,4}$/.test(value)) {
                    message = "CVV must be 3 or 4 digits";
                }
            }

            if (name === "cardNumber") {
                if (!value) {
                    message = "Card number is required";
                } else if (!/^\d{13,19}$/.test(value)) {
                message = "Card number must be 13-19 digits";
                }
            }
        }
        setErrors((prev) => ({ ...prev, [name]: message }));
        return message;
    };


    const handleBlur = (e) => {
        const { name, value } = e.target;
        validateField(name, value);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({
        ...prev,
        // [name]: type === "radio" ? value : value,
        [name]: value
        }));
    };

    const handlePhoneChange = (e) => {
        const { value } = e.target;
        // chỉ giữ ký tự số 0-9
        const onlyNums = value.replace(/\D/g, ""); 
        setForm((prev) => ({ ...prev, phone: onlyNums }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        let newErrors = {};
        Object.entries(form).forEach(([name, value]) => {
            const msg = validateField(name, value); 
            if (msg) {
                newErrors[name] = msg;
            }
        });

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            try {
                // Chuẩn bị payload gửi lên server
                const orderData = {
                    items: cart.map((item) => ({
                        productId: Number(item.id),
                        productName: item.name,      // đảm bảo FE có id sản phẩm
                        quantity: item.quantity,
                        unitPrice: item.price,
                    })),
                    totalAmount: totalAmount,
                    customerName: form.name,
                    phoneNumber: form.phone,
                    address: form.address
                };
                // console.log(cart);
                // console.log(orderData);
                // console.log(user);

                const res = await fetch(`${apiUrl}/orders`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${customer.token}` // gắn token từ login
                    },
                    body: JSON.stringify(orderData)
                });

                const data = await res.json();

                if (res.ok) {
                    showModal("Order successful!", "/");
                    clearCart();
                } else {
                    showModal(data.msg || "Order failed!");
                }
            } catch (err) {
                showModal("Server error, please try again!");
            }
        }
    };

    return(
        <>
            <Header></Header>
            <main className="main">
                <section className="checkout">
                    <div className="container">
                        <div className="checkout__wrapped">
                            <div className="checkout-cart">
                                <h2 className="checkout-heading">Order Summary</h2>
                                <div className="checkout-order__list">
                                    {cart.map((item) => (
                                        <CheckoutItem key={item.id} img={item.img} name={item.name} desc={item.desc} total={item.price * item.quantity}></CheckoutItem>
                                    ))}
                                </div>
                                <div className="checkout-total">
                                    <span>Substotal</span>
                                    <span>${totalAmount.toLocaleString()}</span>
                                </div>
                                <div className="checkout-total">
                                    <span>Shipping</span>
                                    <span>Free</span>
                                </div>
                                <div className="checkout-total">
                                    <span>Total</span>
                                    <span className="checkout-total-price">${totalAmount.toLocaleString()}</span>
                                </div>
                            </div>
                            <div className="checkout-info">
                                <h2 className="checkout-heading">Payment</h2>
                                <form action="" className="checkout-form" onSubmit={handleSubmit}>
                                    <div className="checkout-input__group">
                                        <div>
                                            <input type="text" placeholder="Name" name="name" className="checkout-input checkout-input__name" value={form.name} onChange={handleChange} onBlur={handleBlur}/>
                                            {errors.name && (<p className="error-message">{errors.name}</p>)}
                                        </div>
                                        <div>
                                            <input type="text" placeholder="Phone number" name="phone" className="checkout-input checkout-input__phone" value={form.phone} onChange={handlePhoneChange} onBlur={handleBlur}/>
                                            {errors.phone && (<p className="error-message">{errors.phone}</p>)}
                                        </div>
                                        <input type="text" placeholder="Address" name="address" className="checkout-input checkout-input__address" value={form.address} onChange={handleChange} onBlur={handleBlur} />
                                        {errors.address && (<p className="error-message">{errors.address}</p>)}
                                    </div>
                                    <label htmlFor="" className="checkout-label">Pay With:</label>
                                    <div className="checkout__method">
                                        <input type="radio" value="Card" name="pay-method" className="checkout-pay__card" checked={paymentMethod ==="Card"} onChange={() => setPaymentMethod("Card")}/><span>Card</span>
                                        <input type="radio" value="COD" name="pay-method" className="checkout-pay__cod" checked={paymentMethod ==="Cod"} onChange={() => setPaymentMethod("Cod")}/><span>COD</span>
                                    </div>
                                    <div className={`checkout-input__group ${paymentMethod === "Card" ? "show" : undefined}`}>
                                        <div className="input-group">
                                            <label className="checkout-label">Expiration Date</label>
                                            <input type="text" name="expiration" id="" className="checkout-input" placeholder="MM/YY" value={form.expiration} onChange={handleChange} onBlur={handleBlur}/>
                                            {errors.expiration && (<p className="error-message">{errors.expiration}</p>)}
                                        </div>
                                        <div className="input-group">
                                            <label className="checkout-label">CVV</label>
                                            <input type="text" name="cvv" id="" className="checkout-input" placeholder="123" value={form.cvv} onChange={handleChange} onBlur={handleBlur}/>
                                            {errors.cvv && (<p className="error-message">{errors.cvv}</p>)}
                                        </div>
                                        <div className="input-group">
                                            <label className="checkout-label">Card Number</label>
                                            <input type="text" name="cardNumber" id="" className="checkout-input" placeholder="1234  5678  9101  1121" value={form.cardNumber} onChange={handleChange} onBlur={handleBlur}/>
                                            {errors.cardNumber && (<p className="error-message">{errors.cardNumber}</p>)}
                                        </div>
                                    </div>
                                    {/* Chỉ submit qua onSubmit của form. Gắn cả onClick khiến một
                        lần click gọi handleSubmit 2 lần (double submit). */}
                    <button type="submit" className="btn checkout__sumbit">Place order</button>
                                </form>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
            <Footer color="#e8edde"></Footer>
        </>
    )
}