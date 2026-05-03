import React, { useEffect } from 'react';

const InitialPage = () => {
    useEffect(() => {
        document.title = 'Application Start Sortly!'
    }, [])
    return (
        <section className="py-3">
            <div className="container">
                <div className="row pt-5">
                    <div className="col-12 mb-5">
                        <center>
                            <div className="thankyou-img">
                                <img src="./images/coming-soon.jpg" className="img-fluid" alt='' />
                            </div>
                            <div className="thankyou-text mt-3">
                                <h2 className="main-heading h4">We're Coming Soon</h2>
                                <p>The application form will be available shortly!</p>

                            </div>
                        </center>
                    </div>
                </div>
            </div>
        </section>
    )
}
export default InitialPage;