import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import BlurLoader from "../../CommonComponents/BlurFullPageLoader";
import Header from "./Header";
import SideBar from "./SideBar";
import { GetSession } from "../../CommonComponents/cryptoUtils";

const Protected = (Props) => {
    const { Component } = Props;
    const [auth, setAuth] = useState(false);
    const subLoading = useSelector(state => state.auth.loading)
    const { open } = useSelector((state) => state.header);

    const checkLogin = async () => {
        const user = await GetSession('cookies', 'user');
        if (!user?.loginToken) {
            setAuth(true);
        } else {
            setAuth(true);
        }
    };

    useEffect(() => {
        checkLogin();
    }, [])

    return auth ? (
        <>
            <Header />
            <SideBar />
            <main id="main" className="main" style={open ? { marginLeft: "250px" } : { marginLeft: "0" }}>
                <Component />
            </main>
            {subLoading && <BlurLoader />}
        </>
    ) : <></>
}
export default Protected;