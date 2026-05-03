import React from 'react';
import { useNavigate } from 'react-router-dom';

const SuccessWithForgotPasswordAdmin = ({ EmailID }) => {
    const navigate = useNavigate();
    const extractedEmail = EmailID.match(/\[(.*?)\]/)?.[1] || EmailID;
    return (
        <div className="m-2">
            <div className="thanks-card rounded-0 p-4 d-flex flex-column justify-content-center align-items-center success-card">
                <img
                    src={"images/thanku.png"}
                    className="img-fluid mb-4 success-img"
                   
                    alt="Thank You"
                />
                <h6 className="m-0 mb-3 text-success text-center">
                    Link for Reset Password has been sent to your Email ID
                </h6>
                <a
                    href={`mailto:${extractedEmail}`}
                    className="text-primary  underline text-center success-email"
                   
                >
                    {extractedEmail}
                </a>
                
                <div className="message_body">
                    <button
                        type="button"
                        id="btnSub"
                        className="btn  w-100 fw-bold p-2 success-btn"
                       
                        onClick={() => navigate('login')}
                    >
                        Back To Home Page <i className="fa-solid fa-arrow-left-to-bracket ms-1"></i>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SuccessWithForgotPasswordAdmin;

