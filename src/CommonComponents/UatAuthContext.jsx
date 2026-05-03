import React, { createContext, useContext, useState } from 'react';
import { GetSession } from './cryptoUtils';
const UatAuthContext = createContext();

export const UatAuthProvider = ({ children }) => {
    const [authenticated, setAuthenticated] = useState(
        GetSession('localStorage','RE$klhtry9675dkht5$4695y5u54') === 'Shivam_Sharma_Admin'
    );

    return (
        <UatAuthContext.Provider value={{ authenticated, setAuthenticated }}>
            {children}
        </UatAuthContext.Provider>
    );
};

export const useUatAuth = () => useContext(UatAuthContext);
