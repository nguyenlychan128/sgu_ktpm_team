import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faAngleDown, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons"
import Header from "../components/Header"
import PageHeading from "../components/MainContent/PageHeading"
import ProductItem from "../components/MainContent/ProductItem"
import Footer from "../components/Footer"
import Pagination from "../components/MainContent/Pagination"
import { useState, useEffect } from "react"
export default function Shop(){
    const apiUrl = import.meta.env.VITE_API_URL;
    const [plants, setPlants] = useState([]);
    const [keyword, setKeyword] = useState("");
    const [category, setCategory] = useState("All");
    const [priceFilter, setPriceFilter] = useState("All");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 9;
    
    //  Gọi API lấy sản phẩm
    const fetchProducts = async () => {
        try {
        const params = new URLSearchParams({
            page: currentPage,
            limit,
        });

        if (keyword) params.append("keyword", keyword);
        if (category !== "All") params.append("categoryid", category);
        if (priceFilter !== "All") params.append("price", priceFilter);

        const res = await fetch(`${apiUrl}/product?${params}`, {
            headers: { "ngrok-skip-browser-warning": "true" },
        });

        if (!res.ok) throw new Error("Failed to fetch products");

        const data = await res.json();
        setPlants(data.data || []);
        setTotalPages(data.totalPages || 1);
        } catch (err) {
        console.error("Error fetching products:", err);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [currentPage, category, priceFilter, keyword]);

    const handleSearch = (e) => {
        e.preventDefault();
        setCurrentPage(1);
        fetchProducts();
    };
    return(
        <>
            <Header/>
            <main className="main">
                <PageHeading title="Shop" desc="Find the plants that you want"/>
                <section className="shop">
                    <div className="container">
                        <div className="shop__wrapped-top">
                            <form onSubmit={handleSearch} className="search-group">
                                <input type="text" placeholder="Search" className="search-input" value={keyword}
                                    onChange={(e) => setKeyword(e.target.value)}
                                />
                                <button className="search-action"><FontAwesomeIcon icon={faMagnifyingGlass}/></button>
                            </form>
                            {/* <p className="shop__desc">Showing {filteredPlants.length} Products</p> */}
                        </div>
                        <div className="shop__wrapped-content">
                            <section className="shop__left">
                                <div className="card-wrapped">
                                    <span className="menu-heading">All Categories</span>
                                    <ul className="menu">
                                        <li
                                            className={`menu__item ${category === "All" ? "active" : ""}`}
                                            onClick={() => {
                                                setCategory("All");
                                                setCurrentPage(1);
                                            }}
                                            >
                                            All
                                        </li>
                                        <li
                                            className={`menu__item ${category === 1 ? "active" : ""}`}
                                            onClick={() => {
                                                setCategory(1);
                                                setCurrentPage(1);
                                            }}
                                            >
                                            Indoor
                                        </li>
                                        <li
                                            className={`menu__item ${category === 2 ? "active" : ""}`}
                                            onClick={() => {
                                                setCategory(2);
                                                setCurrentPage(1);
                                            }}
                                            >
                                            Outdoor
                                        </li>
                                    </ul>
                                </div>
                                <div className="card-wrapped">
                                    <input type="checkbox" id="btn-2" hidden/>
                                    <label htmlFor="btn-2" className="menu-heading menu-price">Price<FontAwesomeIcon icon={faAngleDown} className="arrow-icon"/></label>
                                    <ul className="menu drop-price">
                                        <li
                                            className={`menu__item ${priceFilter === "All" ? "active" : ""}`}
                                            onClick={() => {
                                                setPriceFilter("All");
                                                setCurrentPage(1);
                                            }}
                                            >
                                            All
                                        </li>
                                        <li
                                        className={`menu__item ${priceFilter === "lt100" ? "active" : ""}`}
                                            onClick={() => {
                                                setPriceFilter("lt100");
                                                setCurrentPage(1);
                                            }}
                                            >
                                            Less than 100$
                                        </li>
                                        <li
                                            className={`menu__item ${priceFilter === "gt100" ? "active" : ""}`}
                                            onClick={() => {
                                                setPriceFilter("gt100");
                                                setCurrentPage(1);
                                            }}
                                            >
                                            More than 100$
                                        </li>
                                        <li
                                            className={`menu__item ${priceFilter === "eq100" ? "active" : ""}`}
                                            onClick={() => {
                                                setPriceFilter("eq100");
                                                setCurrentPage(1);
                                            }}
                                            >
                                            Equal 100$
                                        </li>
                                    </ul>
                                </div>
                            </section>
                            <section>
                                {plants.length === 0 ? (<p className="no-result">Product not found!</p>) : (
                                        <>
                                            <div className="shop__right">
                                                {plants.map(p => (
                                                    <ProductItem
                                                    key={p.pId}
                                                    id={p.pId}
                                                    name={p.pName}
                                                    desc={p.pDesc}
                                                    img={p.ImgURL}
                                                    price={p.pPrice}
                                                    />
                                                ))}
                                            </div>
                                            {/* Phân trang */}
                                            <div className="shop__bottom">
                                                <Pagination
                                                currentPage={currentPage}
                                                totalPages={totalPages}
                                                onPageChange={setCurrentPage}
                                                />
                                            </div>
                                        </>)}
                            </section>
                        </div>
                    </div>
                </section>
            </main>
            <Footer color="#E8EDDE"/>
        </>
    )
}