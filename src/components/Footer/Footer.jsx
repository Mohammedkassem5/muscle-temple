import React from "react";
import "./Footer.css";
import { Facebook, Instagram, Youtube } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-section">
        <h4>Customer Support</h4>
        <ul>
          <li><a href="#">Customer Service</a></li>
          <li><a href="#">Delivery Information</a></li>
          <li><a href="#">Payment Options</a></li>
          <li><a href="#">Ordering</a></li>
          <li><a href="#">Returns Policy</a></li>
          <li><a href="#">60 Day Satisfaction Guarantee</a></li>
          <li><a href="#">FAQ</a></li>
          <li><a href="#">Contact</a></li>
        </ul>
      </div>

      <div className="footer-section">
        <h4>About Muscle Temple</h4>
        <ul>
          <li><a href="#">Authentic Products</a></li>
          <li><a href="#">Our Quality</a></li>
          <li><a href="#">Terms of Use</a></li>
          <li><a href="#">Privacy Policy</a></li>
          <li><a href="#">Where to Buy</a></li>
          <li><a href="#">Newsletter</a></li>
          <li><a href="#">Cookies</a></li>
          <li><a href="#">Website Accessibility</a></li>
        </ul>
      </div>

      <div className="footer-section">
        <h4>Explore</h4>
        <ul>
          <li><a href="#">Articles</a></li>
          <li><a href="#">Recipes</a></li>
          <li><a href="#">Athletes</a></li>
          <li><a href="#">Upcoming Events</a></li>
        </ul>
      </div>

      <div className="footer-section">
        <h4>Follow Us</h4>
        <div className="social-icons">
          <a href="#"><Facebook size={20} /></a>
          <a href="#"><Instagram size={20} /></a>
          <a href="#"><Youtube size={20} /></a>
        </div>
      </div>

      <div className="footer-section">
        <h4>Need Help?</h4>
        <p><a href="#">Submit query</a></p>
        <p>1-800-705-5226</p>
      </div>
    </footer>
  );
}
