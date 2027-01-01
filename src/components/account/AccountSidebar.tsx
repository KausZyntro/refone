import React from 'react';
import {
    FiUser,
    FiMapPin,
    FiTool,
    FiLogOut
} from "react-icons/fi";

export type AccountTab = 'personal-info' | 'address' | 'buyback-inspection';

interface AccountSidebarProps {
    active: AccountTab;
    onNavigate: (tab: AccountTab) => void;
    onLogout: () => void;
}

const AccountSidebar = ({ active, onNavigate, onLogout }: AccountSidebarProps) => {
    return (
        <div className="dashboard-sidebar">
            <ul className="sidebar-menu">
                <li
                    className={`sidebar-item ${active === 'personal-info' ? 'active' : ''}`}
                    onClick={() => onNavigate('personal-info')}
                >
                    <FiUser className="sidebar-icon" />
                    Personal Information
                </li>
                <li
                    className={`sidebar-item ${active === 'address' ? 'active' : ''}`}
                    onClick={() => onNavigate('address')}
                >
                    <FiMapPin className="sidebar-icon" />
                    Manage Address
                </li>
                <li
                    className={`sidebar-item ${active === 'buyback-inspection' ? 'active' : ''}`}
                    onClick={() => onNavigate('buyback-inspection')}
                >
                    <FiTool className="sidebar-icon" />
                    Buyback Inspection
                </li>
                <li
                    className="sidebar-item"
                    onClick={onLogout}
                    style={{ color: '#e74c3c' }}
                >
                    <FiLogOut className="sidebar-icon" />
                    Logout
                </li>
            </ul>
        </div>
    );
};

export default AccountSidebar;
