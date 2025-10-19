import Header from "../components/Header"
import Hero from "../components/MainContent/Hero"
import Plants from "../components/MainContent/Plants"
import Footer from "../components/Footer"


export default function Home(){
    return(
    <>
        <Header></Header>
        <main>
            <Hero/>
            <Plants/>
        </main>
        <Footer></Footer>
    </>)
}