import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import BlurLoader from '../../CommonComponents/BlurFullPageLoader';
import { NotificationSound } from '../../CommonComponents/CommonNotification';
import { ApiCall } from '../../CommonComponents/CustomHooks';
import SuccessWithForgotPasswordAdmin from './SuccessWithForgotPasswordAdmin';


const ForgotPasswordSlide = () => {
    const inputrefs = useRef([]);
    const [isLoading, setIsLoading] = useState(false)
    const [showSuccess, setShowSuccess] = useState(false);
    const [user, setUser] = useState({ userCode: '' });
    const [emailID, setEmailID] = useState("")

    const canvasRef = useRef(null);
    const [validate, setValidate] = useState({
        captchaValue: '',
        captcha: ''
    })
    const [isValid, setIsValid] = useState(null);
    const generateCaptchaText = () => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
        let text = '';
        for (let i = 0; i < 5; i++) {
            text += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return text;
    };

    const drawCaptcha = (text) => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Adjusted background color for better contrast
        ctx.fillStyle = '#f0f0f0';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const fonts = ['30px Arial'];
        const fontColor = ['000000', '3c6f1e', 'e01313', '417a19', '090b91', '2c3e50', '8e44ad'];
        for (let i = 0; i < text.length; i++) {
            ctx.font = fonts[Math.floor(Math.random() * fonts.length)];
            ctx.fillStyle = '#' + fontColor[Math.floor(Math.random() * fontColor.length)];
            const x = 20 + i * 30 + Math.random() * 10;
            const y = 25 + Math.random() * 10;
            ctx.fillText(text[i], x, y);
        }

        // Random dots (ensure visibility)
        for (let i = 0; i < 50; i++) {
            ctx.fillStyle = '#' + Math.floor(Math.random() * 16777215).toString(16);  // Keeps random but visible
            ctx.beginPath();
            ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, 1, 0, Math.PI * 2);
            ctx.fill();
        }
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        try {
            let res = await ApiCall(`/api/Userlogin/ForgotPassword`, { ...user, ...validate });
            if (res.status === 'SUCCESS') {
                NotificationSound(res.status, res.message, res.focus, inputrefs);
                setEmailID(res.message)
                setShowSuccess(true);
                setIsLoading(false);
            } else {
                const text = generateCaptchaText();
                if (canvasRef.current) {
                    drawCaptcha(text);
                }
                setValidate({ ...validate, captcha: text, captchaValue: '' })
                setIsLoading(false);
                setShowSuccess(false)
                NotificationSound(res.status, res.message, res.focus, inputrefs);
            }
        } catch (error) {
            setIsLoading(false);
            setShowSuccess(false)
            NotificationSound('ERROR', 'An unexpected error occurred. Please try again later.');
        }
    };

    useEffect(() => {
        inputrefs.current['txtUserCode'].focus();
        document.title = 'ForgotPassword'
    }, []);

    useEffect(() => {
        const text = generateCaptchaText();
        if (canvasRef.current) {
            drawCaptcha(text);
        }
        setValidate({ ...validate, captcha: text, captchaValue: '' })
    }, []);

    if (showSuccess) {
        return <SuccessWithForgotPasswordAdmin
            EmailID={emailID}
        />;
    }
    return (
        <>
            <div className="container-fluid bg-login vh-100 d-flex justify-content-center align-items-center" >
                <div className="row" data-aos="zoom-in" data-aos-duration="1000" >
                    <div className="col-sm-3 px-4 py-4 main-login text-black rounded">
                        <div className="text-center">
                            <img src="./images/logo.png" className='img1' alt="..." />
                        </div>
                        <div className="">
                            <h5
                                className="fw-bolder text-center pt-3 pb-2"
                            ><span style={{ color: "#47c55a" }}>Forgot</span> Password
                            </h5>
                            <div className="form-outline mb-3">
                                <label className="form-label mb-0" htmlFor="txtUserCode">
                                    User Code
                                </label>
                                <input
                                    type="text"
                                    maxLength='10'
                                    value={user.userCode}
                                    onChange={(e) => setUser({ ...user, userCode: e.target.value })}
                                    placeholder="User Code"
                                    id="txtUserCode"
                                    ref={ref => (inputrefs.current['txtUserCode'] = ref)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['btnSub'].focus()
                                        }
                                    }}
                                    className="form-control form-control fs-6"
                                />
                            </div>
                            <div className="my-1 recaptcha-container text-center mt-2 gap-2 align-items-center justify-content-center">
                                <div className='' >
                                    <canvas ref={canvasRef} width={250} height={40} />
                                </div>
                                <i className="fa fa-refresh" style={{ cursor: 'pointer' }}
                                    onClick={
                                        async () => {
                                            const text = generateCaptchaText()
                                            setValidate({ ...validate, captcha: text, captchaValue: '' })
                                            await drawCaptcha(text);
                                        }}
                                />
                                <div className="" >
                                    <input
                                        id="txtCaptcha"
                                        placeholder="Enter Captcha"
                                        ref={ref => (inputrefs.current['txtCaptcha'] = ref)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['btnSub'].focus()
                                            };
                                        }}
                                        maxLength="6"
                                        className="form-control"
                                        autoComplete="off"
                                        value={validate.captchaValue}
                                        onChange={(e) => {
                                            setValidate({ ...validate, captchaValue: e.target.value })
                                            setIsValid(true)
                                        }}
                                    />
                                </div>
                            </div>
                            {isValid !== null && (
                                <div>
                                    {isValid ? '' : <p className='text-danger mb-0'>CAPTCHA is incorrect. Try again.</p>}
                                </div>
                            )}
                            <div className="pt-3 mb-2">
                                <button
                                    type="button"
                                    ref={ref => (inputrefs.current['btnSub'] = ref)}
                                    id="btnLogin"
                                    style={{ background: '#fba94e', border: '#fba94e' }}
                                    className={'btn btn-warning w-100 fw-bold'}
                                    onClick={handleSubmit}
                                >
                                    Send Mail <i className="fa-solid fa-arrow-right-to-bracket ms-1" />
                                </button>
                            </div>
                            <div className="rmbr-me">
                                <Link to='/' className="orSec">Back to login</Link>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
            {isLoading && <BlurLoader />}
        </>
    );
};
export default ForgotPasswordSlide;