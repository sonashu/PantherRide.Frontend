import React from 'react';
import { Route, Routes } from 'react-router-dom';
import AppRoutes from './AppRoutes';
import { AdminLayout } from './Components/Layout/AdminLayout';
import ForgotPasswordSlide from './Components/Layout/ForgetPassword';
import Protected from './Protected';
import './custom.css';
import LoginPage from './Components/Layout/Login';

const App = () => {
    return (
        <Routes>
            <Route path="/" element={<AdminLayout />}>
                <Route index element={<LoginPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="forgotpassword" element={<ForgotPasswordSlide />} />
                {AppRoutes.map((item, index) => (
                    <Route
                        path={item.path}
                        key={`menus${index}`}
                        element={<Protected Component={item.element} />}
                    />
                ))}
            </Route>
        </Routes>

    );
}
export default App;