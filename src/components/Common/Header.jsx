import React from 'react';
import { FaMapMarkedAlt, FaBars, FaGithub } from 'react-icons/fa';
import './Header.css';

const Header = ({ toggleSidebar }) => {
  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-button" onClick={toggleSidebar}>
          <FaBars />
        </button>
        <div className="logo">
          <FaMapMarkedAlt className="logo-icon" />
          <h1>Tourist Map Creator</h1>
        </div>
      </div>
      <div className="header-right">
        <a 
          href="https://github.com/MrBL4STER" 
          target="_blank" 
          rel="noopener noreferrer"
          className="github-link"
        >
          <FaGithub />
        </a>
      </div>
    </header>
  );
};

export default Header;