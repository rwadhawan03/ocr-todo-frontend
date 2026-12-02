import React, { useState, useContext } from "react";
import { signInWithGooglePopup } from "../firebase.js"
import { useUser } from '../UserContext.js'; // Adjust the import path as necessary
import "./navbar/Navbar.css";

function Navbar() {
  const [active, setActive] = useState("nav__menu");
  const [icon, setIcon] = useState("nav__toggler");
  const { user, setUser } = useUser();
  const [showTooltip, setShowTooltip] = useState(true); // State to control tooltip visibility
  const [showProfile, setShowProfile] = useState(false);


  const logGoogleUser = async () => {
    const response = await signInWithGooglePopup();
    // console.log(user)
    window.location.reload();
    setUser(response);
    // console.log(response)
    setShowTooltip(false); // Hide tooltip after successful sign-in
  }

  const toggleTooltip = () => {
    setShowTooltip(!showTooltip); // Toggle the visibility
  };

  const logOut = () => {
    setUser(null)
    window.location.reload();
  }

  const profileDetails = () => {
    setShowProfile(!showProfile);
  }

  const navToggle = () => {
    if (active === "nav__menu") {
      setActive("nav__menu nav__active");
    } else setActive("nav__menu");

    // Icon Toggler
    if (icon === "nav__toggler") {
      setIcon("nav__toggler toggle");
    } else setIcon("nav__toggler");
  };


  return (
    <div>
      <div>
    <nav className="nav">
      <a href="/" className="nav__brand" style={{ fontWeight: 'bolder' }}>
        Life Organized
      </a>
      <ul className={active}>
        {/* <li className="nav__item">
          <a href="#" className="nav__link">
            Home
          </a>
        </li> */}
        <li className="nav__item">
          <a href="/training-zone" className="nav__link">
            Training Zone
          </a>
        </li>
        <li className="nav__item">
          <a href="/todo" className="nav__link">
            Daily Tasks
          </a>
        </li>
        <li className="nav__item">
          <a href="/taskcalendar" className="nav__link">
            Task Calendar
          </a>
        </li>
        <div className="auth-container">
          {!user ? (
            <div className="signin-container">
              <button className="signbutton" onClick={logGoogleUser}>Sign In</button>
              {showTooltip && (
                <div className="tooltip" onClick={toggleTooltip}>
                  Sign in to access your tasks
                  <div className="tooltip-arrow"></div> {/* Adjusted class name for clarity */}
                </div>
              )}
            </div>
          ) : (
            <div className="user-info">
              <img className="profilePic" src={user.user.photoURL} alt="profilePic" onClick={profileDetails}/>
                {showProfile && (
                <div className="profiletip" onClick={toggleTooltip}>
                  <br></br>
                  <img className="profilePicBox" src={user.user.photoURL} alt="profilePic"/>
                  <br></br>
                  <span style={{ color: 'rgb(82, 63, 112)', fontSize: '14px' }}>{user.user.email}</span>
                  <br></br>
                  <br></br>
                  <span style={{ fontSize: '20px' }}>Hi, <b>{user.user.displayName}</b>!</span>
                  <br></br>
                  <br></br>
                  <br></br>
                  <button className="signbutton" onClick={() => { logOut(); setShowTooltip(true); }}>Sign Out</button>
                  <br></br>
                  <br></br>
                  <div className="profiletip-arrow"></div> {/* Adjusted class name for clarity */}
                </div>
              )}
            </div>
          )}
        </div>
      </ul>
      <div onClick={navToggle} className={icon}>
        <div className="line1"></div>
        <div className="line2"></div>
        <div className="line3"></div>
      </div>
    </nav>
    </div>
    </div>
  );
}

export default Navbar;
