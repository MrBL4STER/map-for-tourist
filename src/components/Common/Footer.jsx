import React from 'react';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="footer">
      <div className="footer-content">
        <p>&copy; {currentYear} Tourist Map Creator. Все права защищены.</p>
        <div className="footer-links">
          <a href="#about">О проекте</a>
          <a href="#privacy">Конфиденциальность</a>
          <a href="#contact">Контакты</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;