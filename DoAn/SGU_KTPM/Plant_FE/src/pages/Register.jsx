import { Link, useNavigate } from "react-router-dom"
import Header from "../components/Header"
import { useState, useEffect } from "react";
import { useModal } from "../contexts/ModalContext";
import { useAuth } from "../contexts/AuthContext";
export default function Register(){
    const apiUrl = import.meta.env.VITE_API_URL;
    const { showModal } = useModal();
    const [message, setMessage] = useState();
    const { customer } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        repassword: ""
    });
    const [errors, setErrors] = useState({});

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

    // Hàm thuần trả về message; không setState bên trong để handleSubmit
    // không đọc phải `errors` cũ (React setState là bất đồng bộ).
    const validateField = (name, value, formState = form) => {
        let message = "";
        if (name === "name") {
            if (!value) {
                message = "Name is required";
            } else if (value.length < 3) {
                message = "Name must be at least 3 characters";
            } else if (!/^[A-Za-z\s]+$/.test(value)) {
                message = "Name must not contain special characters or numbers";
            }
        }

        if (name === "email") {
            if (!value) {
                message = "Email is required";
            } else if (!/^\S+@\S+\.\S+$/.test(value)) {
                message = "Email is invalid";
            }
        }

        if (name === "password") {
            if (!value) {
                message = "Password is required";
            } else if (value.length < 6) {
                message = "Password must be at least 6 characters";
            }
        }

        if (name === "repassword") {
            if (!value) {
                message = "Password confirmation is required";
            } else if (value !== formState.password) {
                message = "Passwords do not match";
            }
        }
        return message;
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        // Validate lại từ state `form` hiện tại và đọc trả về, không đọc `errors`.
        const newErrors = {};
        Object.entries(form).forEach(([name, value]) => {
            newErrors[name] = validateField(name, value, form);
        });
        setErrors(newErrors);

        if (Object.values(newErrors).every((err) => !err)) {
            try {
                const res = await fetch(`${apiUrl}/user/register`, {
                    method: "POST",
                    headers: {
                    "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: form.name,       // phải viết đúng "Name" chứ không phải "username"
                        email: form.email,     // phải viết đúng "Email" chứ không phải "mail"
                        password: form.password // phải viết đúng "Password"
                    })
                });

                const data = await res.json();

                if (res.ok) {
                    showModal(data.msg, "/Login"); // ví dụ: "Đăng ký thành công"
                } else {
                    setMessage(data.msg)// ví dụ: "Email đã tồn tại"
                }
            } catch (error) {
                showModal("Connect server error");
            }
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
                                <h1 className="login-heading"><strong>Get</strong> Started</h1>
                                <form className="login-form" onSubmit={handleSubmit}>
                                    <div className="form-group">
                                        <input type="text" name="name" className="login-form__input" placeholder="" value={form.name} onChange={handleChange} required onBlur={handleBlur} />
                                        <label htmlFor="name" className="login-form__label">Name</label>
                                        {errors.name && (<p className="error-message">{errors.name}</p>)}
                                    </div>
                                    <div className="form-group">
                                        <input type="email" name="email" className="login-form__input" placeholder="" value={form.email} onChange={handleChange} required onBlur={handleBlur} />
                                        <label htmlFor="email" className="login-form__label">Email</label>
                                        {errors.email && (<p className="error-message">{errors.email}</p>)}
                                        {message && (<p className="error-message">{message}</p>)}
                                    </div>
                                    <div className="form-group">
                                        <input type="password" name="password" className="login-form__input" placeholder="" value={form.password} onChange={handleChange} required onBlur={handleBlur} />
                                        <label htmlFor="password" className="login-form__label">Password</label>
                                        {errors.password && (<p className="error-message">{errors.password}</p>)}
                                    </div>
                                    <div className="form-group">
                                        <input type="password" name="repassword" className="login-form__input" placeholder="" value={form.repassword} onChange={handleChange} required onBlur={handleBlur} />
                                        <label htmlFor="repassword" className="login-form__label">Confirm Password</label>
                                        {errors.repassword && (<p className="error-message">{errors.repassword}</p>)}
                                    </div>
                                    <div className="form-group">
                                        <input type="checkbox" name="" required />
                                        <label htmlFor="">I have read the tearm and policy</label>
                                    </div>
                                    <button type="submit" className="btn btn-login__submit">Register</button>
                                </form>
                                <p className="login-or">Or</p>
                                <p className="dont-have-account">Already have an accout? <Link to="/login" className="redirect">Login</Link></p>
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