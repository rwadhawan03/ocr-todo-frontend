import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import ToDo from "./components/ToDo";
import TrainingZone from "./components/TrainingZone";
import ScrollUp from "./ScrollUp";
import "./App.css"
import TaskCalendar from "./components/Calendar";
import { UserProvider } from './UserContext'; // Adjust the import path as necessary

function getDate() {
  const today = new Date();
  const month = today.getMonth() + 1;
  const year = today.getFullYear();
  const date = today.getDate();
  return `${month}/${date}/${year}`;
}


function App() {

  return (
    <div>
      <UserProvider>
        <Navbar />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/training-zone" element={<TrainingZone />} />
            <Route path="/taskcalendar" element={<TaskCalendar />} />
            <Route path="/todo" element={<ToDo date={getDate()} />} />
          </Routes>
        </BrowserRouter>
        <ScrollUp />
      </UserProvider>
    </div>
  );
}

export default App;
