import { Link } from 'react-router-dom';
import CandidateLoginPage from '../CandidateLayout/Login';
import { useState } from 'react';
import { GetSession } from './cryptoUtils';

const ThankYou = () => {
    const [modalShow, setModalShow] = useState(false);
    const message = GetSession('localStorage', 'message');
    return (
        <>
            <section className="py-3">
                <div className="container">
                    <div className="row pt-5">
                        <div className="col-12 mb-5 text-center">
                            <div className="thankyou-img">
                                <img
                                    src="images/thank-you.png"
                                    className="img-fluid"
                                    style={{ maxWidth: 100 }}
                                    alt=''
                                />
                            </div>
                            <div className="thankyou-text mt-4">
                                <h3 className="main-heading">{"Thanks for Register"}</h3>
                                <p>{message}</p>
                                <Link onClick={() => setModalShow(true)} className="btn blue-btn mt-5">
                                    Go to Login
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <CandidateLoginPage
                headerLogin={true}
                show={modalShow}
                onHide={() => setModalShow(false)}
            />
        </>
    )
}
export default ThankYou;