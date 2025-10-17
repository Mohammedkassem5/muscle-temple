import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, User, Search, LogOut, Menu, X } from "lucide-react";
import { auth, db } from "../../lib/firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, collection, onSnapshot } from "firebase/firestore";
import "./Navbar.css";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const userRef = doc(db, "users", currentUser.uid);
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          const userData = snap.data();

          if (userData.status === "Banned") {
            await signOut(auth);
            setUser(null);
            setError("🚫 Your account has been banned.");
            return;
          }

          setUser({
            uid: currentUser.uid,
            name: userData.name || currentUser.displayName || "User",
            email: currentUser.email,
          });
        } else {
          setUser({
            uid: currentUser.uid,
            name: currentUser.displayName || "User",
            email: currentUser.email,
          });
        }

        const cartRef = collection(db, "carts", currentUser.uid, "items");
        const unsubCart = onSnapshot(cartRef, (snapshot) => {
          setCartCount(snapshot.size);
        });

        return () => unsubCart();
      } else {
        setUser(null);
        setCartCount(0);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
  };

  return (
    <header className="navbar">
      <div className="navbar-top">
        <div className="menu-btn" onClick={() => setMenuOpen(true)}>
          <Menu size={24} />
        </div>

        <div className="logo">
          <Link to="/">MUSCLE TEMPLE</Link>
        </div>

        <div className="search-box">
          <input type="text" placeholder="Search for products" />
          <button>
            <Search size={18} />
          </button>
        </div>

        <div className="nav-icons">
          {user ? (
            <>
              <span className="nav-link">👋 {user.name}</span>
              <button className="logout-btn" onClick={handleLogout}>
                <LogOut size={18} /> Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="nav-link">
              <User size={20} /> Sign In/Register
            </Link>
          )}
          
          <Link to="/cart" className="nav-link nav-cart">
            <ShoppingCart size={20} />
            {cartCount > 0 && (
              <span className="cart-badge">{cartCount}</span>
            )}
          </Link>
        </div>
      </div>

      <nav className="navbar-bottom">
        <ul>
          <li><Link to="/products">Shop by Product</Link></li>
          <li><Link to="/goals">Shop by Goal</Link></li>
          <li><Link to="/explore">Explore</Link></li>
          <li><Link to="/offers">Offers</Link></li>
          <li><Link to="/samples">Samples</Link></li>
          <li><Link to="/calculator">Protein Calculator</Link></li>
        </ul>
      </nav>

      <div className={`side-menu ${menuOpen ? "open" : ""}`}>
        <button className="close-btn" onClick={() => setMenuOpen(false)}>
          <X size={24} />
        </button>
        <ul>
          <li><Link to="/products" onClick={() => setMenuOpen(false)}>Shop by Product</Link></li>
          <li><Link to="/goals" onClick={() => setMenuOpen(false)}>Shop by Goal</Link></li>
          <li><Link to="/explore" onClick={() => setMenuOpen(false)}>Explore</Link></li>
          <li><Link to="/offers" onClick={() => setMenuOpen(false)}>Offers</Link></li>
          <li><Link to="/samples" onClick={() => setMenuOpen(false)}>Samples</Link></li>
          <li><Link to="/calculator" onClick={() => setMenuOpen(false)}>Protein Calculator</Link></li>
          <li><Link to="/login" onClick={() => setMenuOpen(false)}>Sign In / Register</Link></li>
        </ul>
      </div>

      {error && (
        <div style={{ background: "red", color: "white", padding: "10px", textAlign: "center" }}>
          {error}
        </div>
      )}
    </header>
  );
}
