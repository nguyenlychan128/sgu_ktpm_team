export default function PageHeading({title,desc}){
    return(
        <>
            <section className="page-heading">
                <div className="container">
                    <div className="page-heading__row">
                        <h1 className="page-heading__title">{title}</h1>
                        <span className="page-heading__desc">{desc}</span>
                    </div>
                </div>
            </section>
        </>
    )
}