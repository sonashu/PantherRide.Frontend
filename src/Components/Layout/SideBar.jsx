import { memo, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useLocation } from 'react-router-dom';
import { GetSession } from '../../CommonComponents/cryptoUtils';
import { ApiCall } from '../../CommonComponents/CustomHooks';
import { NotificationSound } from '../../CommonComponents/CommonNotification';
import { setOpen } from '../../Redux/Services/headerSlice';

const Sidebar = () => {

    const [menus, setMenus] = useState([]);
    const dispatch = useDispatch();
    const location = useLocation();

    const { open, refreshSidebar } = useSelector((state) => state.header);
    const [activeMenu, setActiveMenu] = useState(null);

    const user = GetSession('cookies', 'user');
    const searchText = "";

    const getSidebar = async () => {

        const res = await ApiCall("/api/User/GetMenu", { searchText });

        if (res.status === 'SUCCESS') {

            const menuData = res.getMenu;
            setMenus(menuData);

            // AUTO DETECT ACTIVE SUBMENU FROM URL
            const currentPath = location.pathname;

            menuData.forEach(menu => {

                if (menu.getSubMenu) {

                    menu.getSubMenu.forEach(sub => {

                        const subPath = `/${sub.folderName}/${sub.pageUrl}`;

                        if (subPath === currentPath) {

                            localStorage.setItem('ID', sub.mpageID);
                            setActiveMenu(menu.menuText); // highlight parent
                        }
                    });
                }
            });
        }

        if (res.status === "ERROR") {
            setMenus([]);
        }

        if (res.status === 'EXPIRED') {
            await NotificationSound(res.status, res.message, res.focus);
        }
    };

    useEffect(() => {

        getSidebar();

        function handleresize() {
            if (window.innerWidth < 1200) {
                dispatch(setOpen(false));
            } else {
                dispatch(setOpen(true));
            }
        }

        handleresize();

        window.addEventListener("resize", handleresize);

        return () => window.removeEventListener("resize", handleresize);

    }, [refreshSidebar, location.pathname]);

    return (
        <>
            <aside
                id="sidebar"
                className="sidebar"
                style={open ? {} : { left: "-250px" }}
            >
                <ul className="sidebar-nav" id="sidebar-nav">
                    {Array.isArray(menus) && menus.length > 0 &&
                        menus.map((menu, index) => {
                            const hasSubMenu = Array.isArray(menu.getSubMenu) && menu.getSubMenu.length > 0;
                            const isParentActive =
                                hasSubMenu &&
                                menu.getSubMenu.some(
                                    sub => sub.mpageID === localStorage.getItem('ID')
                                );
                            return (
                                <li className="nav-item" style={{ cursor: "pointer" }} key={index}>
                                    {hasSubMenu ? (
                                        <>
                                            <div
                                                className={`nav-link collapsed cursor-pointer ${isParentActive ? 'active' : ''}`}
                                                data-bs-target={`#${(menu.menuText).replaceAll(' ', '').replaceAll('&', '')}`}
                                                data-bs-toggle="collapse"
                                                onClick={() => setActiveMenu(menu.menuText)}
                                            >
                                                <i className={menu.cssClass} />
                                                <span>{menu.menuText}</span>
                                                <i className="bi bi-chevron-down ms-auto" />
                                            </div>
                                            <ul
                                                id={`${(menu.menuText).replaceAll(' ', '').replaceAll('&', '')}`}
                                                className={`nav-content collapse sidebar-submenu ${isParentActive ? 'show' : ''}`}
                                                data-bs-parent="#sidebar-nav"
                                            >
                                                {menu.getSubMenu.map((subMenu, i) => {
                                                    const subPath = `/${subMenu.folderName}/${subMenu.pageUrl}`;
                                                    const isSubActive = location.pathname === subPath;
                                                    return (
                                                        <li
                                                            key={i}
                                                            className='mx-2 my-1'
                                                            onClick={() => localStorage.setItem('ID', subMenu.mpageID)}
                                                        >
                                                            <NavLink
                                                                to={subPath}
                                                                id={subMenu.pageID}
                                                                className={isSubActive ? "active" : ""}
                                                            >
                                                                <i className={subMenu.cssClass} />
                                                                <span>{subMenu.menuText && subMenu.menuText.trim()}</span>
                                                            </NavLink>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </>
                                    ) : (
                                        <NavLink
                                            className="nav-link collapsed"
                                            to={`/${menu.folderName}/${menu.pageUrl}`}
                                        >
                                            <i className={menu.cssClass} />
                                            <span>{menu.menuText}</span>
                                        </NavLink>
                                    )}
                                </li>
                            );
                        })}
                </ul>
            </aside>
        </>
    );
};

export default memo(Sidebar);
