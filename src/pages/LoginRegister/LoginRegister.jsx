import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../../lib/firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut,
} from "firebase/auth";
import {
  doc,
  setDoc,
  updateDoc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import "./LoginRegister.css";

export default function LoginRegister() {
  const navigate = useNavigate();

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [registerFirst, setRegisterFirst] = useState("");
  const [registerLast, setRegisterLast] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerConfirm, setRegisterConfirm] = useState("");

  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        loginEmail,
        loginPassword
      );

      const userRef = doc(db, "users", userCredential.user.uid);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        const userData = snap.data();

        if (userData.status === "Banned") {
          await signOut(auth);
          setError("🚫 Your account has been banned.");
          return;
        }

        await updateDoc(userRef, { lastLogin: serverTimestamp() });
      }

      setError("");
      navigate("/"); 
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (registerPassword !== registerConfirm) {
      setError("Passwords do not match");
      return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        registerEmail,
        registerPassword
      );

      await updateProfile(userCredential.user, {
        displayName: `${registerFirst} ${registerLast}`,
      });

      await setDoc(doc(db, "users", userCredential.user.uid), {
        uid: userCredential.user.uid,
        name: `${registerFirst} ${registerLast}`,
        email: registerEmail,
        role: "Customer",
        status: "Active",
        registration: serverTimestamp(),
        lastLogin: serverTimestamp(),
        orders: 0,
        totalSpent: 0,
      });

      setError("");
      navigate("/"); 
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-register-container">
      <h2>Sign in or create an account</h2>
      <hr />

      {error && <p className="error-msg">{error}</p>}

      <div className="forms-wrapper">
        {/* Sign In */}
        <div className="form-box">
          <h3>Sign in</h3>
          <form onSubmit={handleLogin}>
            <label>Email Address</label>
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />

            <button type="submit" className="btn black-btn">
              SIGN IN
            </button>
          </form>
        </div>

        {/* Register */}
        <div className="form-box">
          <h3>Create an account</h3>
          <form onSubmit={handleRegister}>
            <label>First name</label>
            <input
              type="text"
              value={registerFirst}
              onChange={(e) => setRegisterFirst(e.target.value)}
              placeholder="First name"
              required
            />

            <label>Last name</label>
            <input
              type="text"
              value={registerLast}
              onChange={(e) => setRegisterLast(e.target.value)}
              placeholder="Last name"
              required
            />

            <label>Email address</label>
            <input
              type="email"
              value={registerEmail}
              onChange={(e) => setRegisterEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={registerPassword}
              onChange={(e) => setRegisterPassword(e.target.value)}
              placeholder="Enter password"
              required
            />

            <label>Confirm password</label>
            <input
              type="password"
              value={registerConfirm}
              onChange={(e) => setRegisterConfirm(e.target.value)}
              placeholder="Confirm password"
              required
            />

            <button type="submit" className="btn black-btn">
              REGISTER
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
