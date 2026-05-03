import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { NotificationSound } from '../../CommonComponents/CommonNotification';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import ConstructionIcon from '@mui/icons-material/Construction';
import { ApiCall } from '../../CommonComponents/CustomHooks';
import { SetSession } from '../../CommonComponents/cryptoUtils';
import SuccessWithForgotPasswordAdmin from './SuccessWithForgotPasswordAdmin';
import BlurLoader from '../../CommonComponents/BlurFullPageLoader';

export default function LoginPage() {
    const navigate = useNavigate();
    const inputrefs = useRef([]);
    const [isLoading, setIsLoading] = useState(false)
    const [showSuccess, setShowSuccess] = useState(false);
    const [emailID, setEmailID] = useState("")
    const [formData, setFormData] = useState({ userCode: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const handleForgetPassword = async () => {
        setIsLoading(true);
        try {
            let res = await ApiCall(`/api/UserLogin/ForgetPassword`, { userCode: formData.userCode });
            if (res.status === 'SUCCESS') {
                //NotificationSound(res.status, res.message, res.focus, inputrefs);
                setEmailID(res.message)
                setShowSuccess(true);
                setIsLoading(false);
            } else {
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
    const handleSubmit = async () => {
        setLoading(true);
        const data = await ApiCall('/api/UserLogin/Login', formData);
        if (data.status === 'SUCCESS') {
            const user = {
                loginToken: data?.token,
                loginUserCode: data?.loginUserCode,
                loginUserName: data?.userName,
                type: data?.type,
            };
            await SetSession('sessionstorage', 'token', data.token);
            await SetSession('cookies', 'user', user);
            setLoading(false);
            navigate('/Dashboard/Dashboard');
            NotificationSound(data.status, data.message, data.focus, inputrefs);
        } else {
            setLoading(false);
            NotificationSound(data.status, data.message, data.focus, inputrefs);
        }
    };
    if (showSuccess) {
        return <SuccessWithForgotPasswordAdmin
            EmailID={emailID}
        />;
    }
    return (
        <div className="fleet-page">

            {/* ── Left: Branding ── */}
            <div className="fleet-left col-md-6">
                <div className="fleet-left-inner">

                    <svg className="fleet-svg" viewBox="0 0 350 230" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="80" y="120" width="120" height="60" rx="8" fill="white" opacity="0.95" />
                        <rect x="85" y="125" width="50" height="40" rx="4" fill="#f7951d" />
                        <rect x="100" y="135" width="20" height="20" fill="white" opacity="0.3" />
                        <rect x="145" y="130" width="50" height="45" rx="4" fill="white" opacity="0.3" />
                        <circle cx="110" cy="185" r="12" fill="#333" />
                        <circle cx="110" cy="185" r="8" fill="#dee2e6" />
                        <circle cx="170" cy="185" r="12" fill="#333" />
                        <circle cx="170" cy="185" r="8" fill="#dee2e6" />
                        <rect x="190" y="90" width="90" height="45" rx="6" fill="white" opacity="0.7" />
                        <rect x="195" y="95" width="35" height="30" rx="3" fill="#623089" opacity="0.6" />
                        <circle cx="215" cy="140" r="9" fill="#333" opacity="0.7" />
                        <circle cx="215" cy="140" r="6" fill="#dee2e6" opacity="0.7" />
                        <circle cx="260" cy="140" r="9" fill="#333" opacity="0.7" />
                        <circle cx="260" cy="140" r="6" fill="#dee2e6" opacity="0.7" />
                        <circle cx="50" cy="80" r="20" fill="white" opacity="0.9" />
                        <path d="M50 70 L50 85 M45 80 L55 80" stroke="#f7951d" strokeWidth="3" strokeLinecap="round" />
                        <circle cx="290" cy="170" r="20" fill="white" opacity="0.9" />
                        <path d="M290 160 L290 175 M285 170 L295 170" stroke="#623089" strokeWidth="3" strokeLinecap="round" />
                        <path className="fleet-dash" d="M 70 80 Q 140 100 220 130"
                            stroke="white" strokeWidth="2" strokeDasharray="8 5" opacity="0.65" />
                    </svg>

                    <h2>Fleet Management System</h2>
                    <p>Track, Monitor &amp; Optimize Your Fleet Operations</p>

                    <div className="fleet-features">
                        <div className="fleet-feat">
                            <div className="fleet-feat-icon"><LocalShippingIcon fontSize="small" /></div>
                            <div><strong>Real-time Tracking</strong><small>Monitor all vehicles live</small></div>
                        </div>
                        <div className="fleet-feat">
                            <div className="fleet-feat-icon"><AnalyticsIcon fontSize="small" /></div>
                            <div><strong>Analytics Dashboard</strong><small>Detailed performance insights</small></div>
                        </div>
                        <div className="fleet-feat">
                            <div className="fleet-feat-icon"><ConstructionIcon fontSize="small" /></div>
                            <div><strong>Maintenance Alerts</strong><small>Automated service reminders</small></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Right: Form ── */}
            <div className="fleet-right col-md-6">
                <div className="fleet-card">

                    <div className="fleet-card-header">
                        <img className="fleet-card-logo" src="./images/logo.png" alt="Logo" />
                        <div className="fleet-brand">
                            <div className="fleet-brand-icon"><LocalShippingIcon fontSize="small" /></div>
                            <span className="fleet-brand-name">Fleet Management</span>
                        </div>
                        <p className="fleet-card-sub">Welcome back — sign in to continue</p>
                    </div>

                    <hr className="fleet-divider" />

                    <div className="fleet-field">
                        <label className="fleet-label" htmlFor="txtUserCode">
                            User Code <span className="text-danger">*</span>
                        </label>
                        <input
                            id="txtUserCode"
                            type="text"
                            className="fleet-input"
                            placeholder="Enter your user code"
                            ref={(el) => (inputrefs.current['txtUserCode'] = el)}
                            value={formData.userCode}
                            onChange={(e) => setFormData(p => ({ ...p, userCode: e.target.value }))}
                            onKeyDown={(e) => { if (e.key === 'Enter') inputrefs.current['txtPassword'].focus(); }}
                        />
                    </div>

                    <div className="fleet-field">
                        <label className="fleet-label" htmlFor="txtPassword">
                            Password <span className="text-danger">*</span>
                        </label>
                        <div className="fleet-pw">
                            <input
                                id="txtPassword"
                                type={showPassword ? 'text' : 'password'}
                                className="fleet-input"
                                placeholder="Enter your password"
                                ref={(el) => (inputrefs.current['txtPassword'] = el)}
                                value={formData.password}
                                onChange={(e) => setFormData(p => ({ ...p, password: e.target.value }))}
                                onKeyDown={(e) => { if (e.key === 'Enter') inputrefs.current['btnSubmit'].focus(); }}
                            />
                            <button
                                type="button"
                                className="fleet-eye"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <i className="fa-regular fa-face-grin-beam"></i> : <i className="fa-regular fa-face-rolling-eyes"></i>}
                            </button>
                        </div>
                    </div>

                    <div className="fleet-row">
                        <label className="fleet-remember">
                            <input type="checkbox" /> Remember me
                        </label>
                        <a   className="fleet-forgot" onClick={handleForgetPassword}>
                        
                            Forgot Password?
                        </a>
                    </div>

                    <button
                        id="btnSubmit"
                        ref={(el) => (inputrefs.current['btnSubmit'] = el)}
                        className="fleet-btn"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading && <span className="fleet-spinner" />}
                        {loading ? 'Signing in…' : 'Sign In'}
                    </button>

                    {/*<p className="fleet-footer">*/}
                    {/*    Need access? <a href="#">Contact Administrator</a>*/}
                    {/*</p>*/}
                </div>
            </div>
            {isLoading && <BlurLoader />}
        </div>
    );
}
