import { Link } from 'react-router-dom';

const PageNotFound = () => {
    return (
        <section className="py-3" style={{ backgroundColor: '#fff', height: '100vh' }}>
            <div className="container">
                <div className="row pt-5">
                    <div className="col-12 mb-5">
                        <center>
                            <div className="thankyou-img">
                                <img src="./images/page_lost.gif" className="img-fluid" alt='PageNotFound' width='500' />
                            </div>
                            <div className="thankyou-text">
                                <h1 className="main-heading">404</h1>
                                <h6 className="main-heading">Looks like your're lost!</h6>

                                <Link to="/" className="btn btn-primary text-white mt-3">
                              Back
                                </Link>
                            </div>
                        </center>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default PageNotFound;