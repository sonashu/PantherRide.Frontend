import React, { useState } from 'react';
import { useUatAuth } from './UatAuthContext';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import { SetSession } from './cryptoUtils';

const CORRECT_PASSWORD = process.env.REACT_APP_UAT_Generation;

const UatPasswordGate = ({ children }) => {
    const { authenticated, setAuthenticated } = useUatAuth();
    const [password, setPassword] = useState('');

    const handleLogin = () => {
        if (password === CORRECT_PASSWORD) {
            SetSession('localStorage', 'RE$klhtry9675dkht5$4695y5u54', 'Shivam_Sharma_Admin');
            setAuthenticated(true);
        } else {
            alert('Incorrect password');
        }
    };

    if (!authenticated) {
        return (
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100vh',
                background: '#f5f5f5',
                fontFamily: 'Arial, sans-serif',
            }}>
                <div style={{
                    padding: '40px',
                    borderRadius: '12px',
                    backgroundColor: '#ffffff',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                    textAlign: 'center',
                    minWidth: '320px',
                }}>
                    <img
                        src="./images/main-logo.png"
                        alt="Logo"
                        style={{
                            width: '100px',
                            height: 'auto',
                            marginBottom: '20px',
                        }}
                    />
                    <Row className='justify-content-center'>
                        <Col md="12">
                            <h4 className='text-center fw-bold'>Welcome To <br /> Tripura Public Service Commission</h4>
                            <span className='city_button'>AGARTALA</span>
                        </Col>
                    </Row>
                    <h6 className='mt-2'>Enter password to access the UAT environment</h6>

                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        autoComplete="off"
                        spellCheck="false"
                        style={{
                            padding: '10px 15px',
                            borderRadius: '6px',
                            border: '1px solid #ccc',
                            width: '100%',
                            marginBottom: '20px',
                            fontSize: '16px',
                            outlineColor: '#3acd5a',
                        }}
                    />

                    <button
                        onClick={handleLogin}
                        className='btn-sm btn'
                        style={{
                            backgroundColor: '#f5a942',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '10px 20px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            transition: 'background 0.3s',
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e69233'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f5a942'}
                    >
                        Submit
                    </button>
                    <p>
                        To apply for any post, <a style={{ color: '#008000' }} href="https://tpsc.onlinetripura.in/">click here</a>.
                    </p>
                </div>
            </div>
        );
    }
    return children;
};

export default UatPasswordGate;
