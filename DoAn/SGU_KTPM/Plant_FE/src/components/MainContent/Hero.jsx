import { Link } from "react-router-dom"
export default function Hero(){
    return(
        <>
            <section className="hero">
                <div className="container">
                    <div className="hero__wrapped">
                        <div className="hero__content">
                            <h1 className="hero__heading">Plants are our Passion</h1>
                            <p className="hero__desc">Even if you don’t have a green thumb, you can still have a green home.</p>
                            <Link to="/shop" className="btn hero__btn">GET PLANTS</Link>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}