import React, { useEffect, useLocation } from "react";
import { Link } from "react-router-dom"; // Import Link
import "./home/Home.css"
import careHome from "../img/careHome.png"

export default function Home() {
  return (
    <div className="content-container">
      <div className="text-content">
        <h1 className="enc animated-heading">Let's Take the First Step Towards a Life Organized</h1>
        <h2 className="enc animated-subheading">Organize your tasks, simplify your day</h2>
        <Link to="/todo" className="enc animated-button">Go to Daily Tasks</Link>
      </div>
      <div className="img-content">
        <img src={careHome} alt="Care Home" className="imgHome"/>
      </div>
    </div>
  );
}
