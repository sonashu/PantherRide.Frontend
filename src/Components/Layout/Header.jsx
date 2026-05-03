import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { AiOutlineFullscreen, AiOutlineFullscreenExit } from "react-icons/ai";
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { NotificationSound } from '../../CommonComponents/CommonNotification';
import { ApiCall } from '../../CommonComponents/CustomHooks';
import { CommonApiData } from '../../CommonComponents/EnvConfig';
import { SelectInputBox } from '../../CommonComponents/InputBox';
import { GetSession, RemoveSession, SetSession } from '../../CommonComponents/cryptoUtils';
import { setSubLoading } from '../../Redux/Services/AuthSlice';
import { setLanguage, setTranslate } from '../../Redux/Services/LanuageSlice';
import { setOpen } from '../../Redux/Services/headerSlice';
export const toggleFullScreen = (event, ID, setIsFullScreen, isFullScreen) => {
    if (!isFullScreen) {
        // Request full screen
        let element = document.documentElement;
        if (ID !== undefined && ID !== '') {
            element = document.getElementById(ID);
        }
        if (element) {
            if (element.requestFullscreen) {
                element.requestFullscreen();
            } else if (element.mozRequestFullScreen) {
                element.mozRequestFullScreen();
            } else if (element.webkitRequestFullscreen) {
                element.webkitRequestFullscreen();
            } else if (element.msRequestFullscreen) {
                element.msRequestFullscreen();
            }
            element.style.overflow = 'auto';
            setIsFullScreen(true);
        }
    }
    else {
        // Exit full screen
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.mozCancelFullScreen) {
            document.mozCancelFullScreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
        document.body.style.overflow = 'auto';
        setIsFullScreen(false);
    }
};

const Header = () => {
    const dispatch = useDispatch()
    const open = useSelector((state) => state.header.open);
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [isDropdown, setIsDropdown] = useState(false)
    const user = GetSession('cookies', 'user');
    const profilePic = GetSession('localStorage', 'profile');
    const inputrefs = useRef([]);
    const navigate = useNavigate()
    const data = CommonApiData()
    const { language } = useSelector(state => state.lang);

    const Logout = async () => {
        let user = GetSession('cookies', 'user');

        //let userName = GetSession('cookies', 'userName')



        const logoutData = {
            userCode: user.loginUserCode,
            loginToken: user.loginToken,
            //User: userName
        }
        let data = await ApiCall('/api/UserLogin/Logout', logoutData)

        await RemoveSession('cookies', 'user')


        if (data.status === "SUCCESS" && data.message === "Successfully Logout") {
            await navigate('/');
            await NotificationSound(data.status, data.message)
        }
    };

    const LanuageTranslter = async (Value) => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/GetTranslationMasterData', { Language: Value })
        await dispatch(setSubLoading(false))
        if (data.Status === 'SUCCESS') {
            const filteredData = data.Data.map(item => ({
                Keyword: item.Keyword,
                Value: item.Value
            }));
            dispatch(setTranslate(filteredData))
            localStorage.setItem('translations', JSON.stringify(filteredData));
            // console.log('Data stored in local storage:', filteredData);

        }
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus,);
        }
    }
    useEffect(() => {
        document.body.classList.add('light');
    }, []);

    useEffect(() => {
        if (!user?.loginToken) {
            NotificationSound('EXPIRED', 'EXPIRED')
            navigate('/');
        }
    }, [user]);

    return (
        <>
            <nav className={`navbar navbar-expand-lg fixed-top navbar-light main-header p-0`}>
                <div className="container-fluid align-items-center w-100 ">
                    <div className="d-flex justify-content-between" style={{ width: "250px" }}>

                        <img src={'./images/logo1.jpeg'} className={`icon`} alt='Admin logo' style={{ height: "51px", padding: "2px", marginLeft: "15px" }} />
                        <i onClick={() => dispatch(setOpen(!open))} className="fa-solid fa-bars mx-3 " style={{ marginTop: "10px" }}></i>
                    </div>


                    <div className="d-flex align-items-center px-4 justify-content-between">
                        <SelectInputBox
                            required={true}
                            id='txtLanuage'
                            inputrefs={inputrefs}
                            value={language}
                            divclassname='col-md-4 mb-1  mt-1 me-3 col-4'
                            onChange={async (e) => {
                                const newValue = e.target.value;
                                dispatch(setLanguage(newValue))
                                await LanuageTranslter(newValue);
                                localStorage.setItem('Language', JSON.stringify(newValue));
                            }}
                        >

                            <option value='English'>English</option>
                            <option value='Arabic'>Arabic</option>
                        </SelectInputBox>
                        <ul className="navbar-nav ms-auto d-flex flex-row nav-side-icon align-items-center">
                            <li key='an' className="d-flex align-items-center">

                                <div
                                    className="nav-item dropdown nav-link dropdown-toggle d-flex align-items-center"
                                    role="button"
                                    data-bs-toggle="dropdown"
                                    onClick={() => setIsDropdown(!isDropdown)}
                                    aria-expanded={isDropdown}
                                >
                                    <div className='px-3 py-1'>
                                        <p className='m-0 fw-bold' style={{ fontSize: '13px', color: 'var(--text)' }}>
                                            <span className='green_dot'></span>
                                            {data?.UserCode ? `${data?.UserName} [${data?.UserCode}]` : '[WELCOME ADMIN]'}
                                        </p>
                                    </div>
                                    <img
                                        src={profilePic ? `data:image/png;base64,${profilePic}` : './images/avatar.png'}
                                        alt='user'
                                        onError={(e) => { e.target.style.display = 'none'; }}
                                        style={{ width: '30px', height: '30px', borderRadius: '50%' }}
                                    />
                                </div>
                                <ul className="dropdown-menu dropdown-menu-end p-0">
                                    <li key='ChangePassword'>
                                        <Link to='/User/ChangePassword' className="dropdown-item" style={{ fontSize: '13px', color: 'var(--text)' }} >Change Password</Link>
                                    </li>
                                    <li key='logout'>
                                        <button className="dropdown-item" style={{ fontSize: '13px', color: 'var(--text)' }} onClick={() => { Logout() }}>Logout</button>
                                    </li>
                                </ul>
                            </li>
                            <li>
                                <span
                                    style={{
                                        color: 'var(--blue)',
                                        fontSize: '25px',
                                        cursor: 'pointer'
                                    }}
                                    className="pe-3"
                                    title='Full Screen'
                                    onClick={(event) => toggleFullScreen(event, '', setIsFullScreen, isFullScreen)}
                                >
                                    {!isFullScreen ? <AiOutlineFullscreen /> : <AiOutlineFullscreenExit />}
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>
        </>
    )
}
export default Header;