import React from 'react';
import { Outlet } from 'react-router-dom';

export let accessedAdminFirst = false;

export const AdminLayout = () => {
    accessedAdminFirst = true;
    return (
        <>
            <Outlet />
        </>
    );
};
