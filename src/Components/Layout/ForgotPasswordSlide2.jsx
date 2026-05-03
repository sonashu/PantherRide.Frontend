import React, { useEffect, useRef, useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import BlurLoader from '../../CommonComponents/BlurFullPageLoader';
import { NotificationSound } from '../../CommonComponents/CommonNotification';
import { ApiCall, encryptPassword } from '../../CommonComponents/CustomHooks';
import { InputBox } from '../../CommonComponents/InputBox';

const ForgotPassword = () => {
    const inputrefs = useRef([]);
    const navigate = useNavigate();
    const location = useLocation();
    const [isLoading, setIsLoading] = useState(false)
    let url = window.location.search;
    const queryString = new URLSearchParams(url);
    const UserCode = queryString.get('UserCode');
    const ForgetToken = queryString.get('Token');
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        userCode: UserCode,
        newPassword: '',
        confirmPassword: ''
    });
    const handleSubmit = async () => {
        setIsLoading(true);
        const bodyData = { ...formData, UserCode, ForgetToken, NewPassword: encryptPassword(formData.newPassword), ConfirmPassword: encryptPassword(formData.confirmPassword) };
        try {
            let res = await ApiCall(`/api/UserLogin/UpdateForgotPassword`, bodyData);
            if (res.status === 'SUCCESS') {
                NotificationSound(res.status, res.message, res.focus, inputrefs);
                const redirectPath = '/';
                setTimeout(() => {
                    setIsLoading(false);
                    navigate(location.state || redirectPath);
                }, 700);
            } else {
                setIsLoading(false);
                setFormData(formData => ({
                    ...formData,
                    newPassword: '',
                    confirmPassword: ''
                }))
                NotificationSound(res.status, res.message, res.focus, inputrefs);
            }
        } catch (error) {
            setIsLoading(false);
            console.error('Login failed', error);
            NotificationSound('ERROR', 'An unexpected error occurred. Please try again later.');
        }
    };
    const handleTogglePassword = (field) => {
        setShowPassword((prevShowPassword) => ({ ...prevShowPassword, [field]: !prevShowPassword[field] }));
    };
    useEffect(() => {
        inputrefs.current['txtNewPassword'].focus();
        document.title = 'ForgotPassword'
    }, []);

    return (
        <div className="container-fluid bg-login vh-100 d-flex justify-content-center align-items-center" >
            <div className="row" data-aos="zoom-in" data-aos-duration="1000" >
                <div className="col-sm-3 px-4 py-4 main-login text-black rounded">
                    <div className="text-center">
                        <img src="./images/logo.png" className='img1' alt="..." />
                    </div>
                    <h5
                        className="fw-bolder text-center pt-3 pb-2"
                    ><span className="forgot-password-highlight">Forgot</span> Password
                    </h5>
                    <div className="row g-3">
                        <InputBox
                            id="txtUserCode"
                            type="text"
                            divclassname="col-12"
                            label="User Code"
                            placeholder="User Code"
                            inputrefs={inputrefs}
                            value={formData.userCode}
                            disabled
                        />
                        <div style={{ position: "relative" }}>
                            <InputBox
                                id="txtNewPassword"
                                type={showPassword.newPassword ? 'text' : 'password'}
                                divclassname="col-12"
                                label="New Password"
                                placeholder="New Password"
                                required={true}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtConfirmPassword'].focus();
                                    }
                                }}
                                inputrefs={inputrefs}
                                onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                                value={formData.newPassword}
                            />
                            <span  className="forgot-password-eye-new" onClick={() => handleTogglePassword('newPassword')}>
                                {showPassword.newPassword ? <FaEyeSlash /> : <FaEye />}
                            </span>
                        </div>
                        <div style={{ position: "relative" }}>
                            <InputBox
                                id="txtConfirmPassword"
                                type={showPassword.confirmPassword ? 'text' : 'password'}
                                divclassname="col-12"
                                label="Confirm Password"
                                placeholder="Confirm Password"
                                required={true}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['btnSub'].focus();
                                    }
                                }}
                                inputrefs={inputrefs}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                value={formData.confirmPassword}
                            />
                            <span  className="forgot-password-eye-confirm" onClick={() => handleTogglePassword('confirmPassword')}>
                                {showPassword.confirmPassword ? <FaEyeSlash /> : <FaEye />}
                            </span>
                        </div>
                        <div className="col-12 pt-3">
                            <button
                                type="button"
                                ref={(ref) => (inputrefs.current['btnSub'] = ref)}
                                id="btnLogin"
                                
                                className="btn w-100 fw-bold forgot-password-btn"
                                onClick={handleSubmit}
                            >
                                Reset Password <i className="fa-solid fa-save ms-1"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            {isLoading && <BlurLoader />}
        </div>
    );
};
export default ForgotPassword;