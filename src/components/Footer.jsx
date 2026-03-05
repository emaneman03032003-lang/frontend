import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          {/* About Section */}
          <div className="footer-section">
            <h4>🔥 GN SONS</h4>
            <p>Premium luxury e-commerce platform delivering excellence.</p>
            <div className="social-links">
              <a href="#" title="Facebook">f</a>
              <a href="#" title="Instagram">📷</a>
              <a href="#" title="Twitter">𝕏</a>
            </div>
          </div>

       

          {/* Contact Info */}
          <div className="footer-section">
            <h4>Contact Us</h4>
            <p>📞 <strong>0302-0060496</strong></p>
            <p>📧 <strong>fysal3377@gmail.com</strong></p>
            <p>🕐 24/7 Support</p>
          </div>

          {/* Payment Methods */}
          <div className="footer-section">
            <h4>Payment Methods</h4>
            <ul>
              <li>💳 Cash on Delivery</li>
              <li>🏦 EasyPaisa</li>
              <li>📱 JazzCash</li>
            </ul>
          </div>
        </div>

        <hr style={{ borderColor: '#333333', margin: '30px 0' }} />

        {/* Bottom Footer */}
        <div className="footer-bottom">
          <p>&copy; 2026 GN SONS. All rights reserved.</p>
         
        </div>
      </div>
    </footer>
  );
};

export default Footer;
