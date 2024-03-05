import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import ToDo from "./components/ToDo";
import ScrollUp from "./ScrollUp";
import "./App.css"

function App() {
  return (
    <div>
      <Navbar />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/todo" element={<ToDo />} />
        </Routes>
      </BrowserRouter>
      <ScrollUp />
    </div>
  );
}

export default App;
