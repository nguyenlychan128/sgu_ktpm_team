import { Link } from "react-router-dom"
import Header from "../components/Header"
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // import hook navigate
import { useAuth } from "../contexts/AuthContext";
export default function Login(){
    const apiUrl = import.meta.env.VITE_API_URL;
    const [form, setForm] = useState({email: "", password: ""});
    const [message, setMessage] = useState("");
    const navigate = useNavigate(); // tạo navigate
   const { customer, loginCustomer} = useAuth();

    useEffect(() => {
        if (customer) {
            navigate("/"); // redirect về home nếu login r
        }
    }, [customer, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prevForm) => ({
            ...prevForm,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
        const res = await fetch(`${apiUrl}/user/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: form.email,
                password: form.password
            })
        });

        const data = await res.json();
        if (res.ok) {
            if(data.role === "Customer")
            {
                // Lưu token nếu backend trả về
                loginCustomer({ ...data.customer, token: data.token });
                // chuyển sang trang home
                navigate("/");
            } else {
                setMessage("You are not a customer");
            }
        } else {
            setMessage(data.msg || "Login failed");
        }
        } catch (err) {
            setMessage("Server error");
        }
    };
    return(
        <>
            <Header/>
            <main className="main">
                <section className="login">
                    <div className="container">
                        <div className="login__wrapped">
                            <div className="login-content">
                                <h1 className="login-heading"><strong>Green</strong> Thumb</h1>
                                <form className="login-form" onSubmit={handleSubmit}>
                                    <div className="form-group">
                                        <input type="email" name="email" className="login-form__input" placeholder=" " required value={form.email} onChange={handleChange}/>
                                        <label htmlFor="email" className="login-form__label">Email</label>
                                    </div>
                                    <div className="form-group">
                                        <input type="password" name="password" className="login-form__input" placeholder="" required value={form.password} onChange={handleChange}/>
                                        <label htmlFor="password" className="login-form__label">Password</label>
                                    </div>
                                    {message && (<p className="error-message">{message}</p>)}
                                    <input type="submit" value="Login" className="btn btn-login__submit"/>
                                </form>
                                <p className="login-or">Or</p>
                                <p className="dont-have-account">Don't have an accout? <Link to="/register" className="redirect">Register</Link></p>
                            </div>
                            <figure className="login-media">
                                <img src="/imgs/login-bg.jpg" alt="" className="login-img" />
                            </figure>
                        </div>
                    </div>
                </section>
            </main>
        </>
    )
}