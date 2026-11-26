import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import './Nav.css';

export const Nav = () => {
    const { pathname } = useLocation();
    const isPlantsActive = pathname === '/' || pathname.startsWith('/plant/');
    const isDevicesActive = pathname === '/devices' || pathname.startsWith('/device/');
    const isStatsActive = pathname === '/stats' || pathname.startsWith('/telemetry/');

    return (
        <nav className="nav" aria-label="Main navigation">
            <div className="nav-header">
                <NavLink className="nav-brand" to="/">RE-PLANTED</NavLink>
            </div>
            <ul>
                <li><NavLink className={isPlantsActive ? 'nav-link-active' : undefined} to="/" end aria-current={isPlantsActive ? 'page' : undefined}>Plants</NavLink></li>
                <li><NavLink className={isDevicesActive ? 'nav-link-active' : undefined} to="/devices" end aria-current={isDevicesActive ? 'page' : undefined}>Devices</NavLink></li>
                <li><NavLink className={isStatsActive ? 'nav-link-active' : undefined} to="/stats" end aria-current={isStatsActive ? 'page' : undefined}>Stats</NavLink></li>
                <li><NavLink className={pathname === '/contact' ? 'nav-link-active' : undefined} to="/contact" end aria-current={pathname === '/contact' ? 'page' : undefined}>Contact</NavLink></li>
            </ul>
        </nav>
    );
};

export default Nav;