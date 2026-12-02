import React, { useState, useEffect, useContext } from 'react';
import "./calendar/Calendar.css";
import ToDo from "./ToDo.js"
import { db } from "../firebase";
import { useUser } from '../UserContext.js'; // Adjust the import path as necessary
import {
  collection,
  getDocs,
  setDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

const monthNames = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];

  function renderDate(day, month, year) {
    return `${month}/${day}/${year}`;
  }

function Calendar() {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const currentDate = today.getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay(); // Get the first day of the month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate(); // Get total days in the month
  const [showToDo, setShowToDo] = useState(false); // State to control visibility
  const [selectedDate, setSelectedDate] = useState(null); // State for the selected date
  const [allTasks, setAllTasks] = useState([]);
  const { user, setUser } = useUser();


  useEffect(() => {
    const fetchTasks = async () => {
      var queryUrl = "todoStorage/" + (user.user.uid).toString() + "/tasks"
      const querySnapshot = await getDocs(collection(db, queryUrl));
      let tasks = querySnapshot.docs.map(doc => doc.data().timestamp.split('T')[0]); // Assuming timestamps are ISO strings
      tasks = [...new Set(tasks)];
      setAllTasks(tasks);
    };
    fetchTasks();
    console.log(user)
  }, [currentMonth, currentYear, user]);

  const handleDayClick = (day) => {
    const selectedDate = new Date(currentYear, currentMonth, day).toLocaleDateString();
    setSelectedDate(selectedDate); // Update the selected date
    setShowToDo(true); // Show the ToDo component
  };

  const closeToDo = () => {
    setShowToDo(false); // Hide ToDo component and show calendar
    window.location.reload();
  };

  // Navigate to the previous month
  const prevMonth = () => {
    setCurrentMonth(currentMonth => {
      if (currentMonth === 0) {
        setCurrentYear(currentYear - 1);
        return 11; // December of the previous year
      } else {
        return currentMonth - 1;
      }
    });
  };

  // Navigate to the next month
  const nextMonth = () => {
    setCurrentMonth(currentMonth => {
      if (currentMonth === 11) { // December, so move to January next year
        setCurrentYear(currentYear + 1);
        return 0;
      } else {
        return currentMonth + 1;
      }
    });
  };

  const generateMonth = () => {
      let emptySlots = [];
      for (let i = 0; i < firstDayOfMonth; i++) {
        emptySlots.push(
          <div key={`empty-${i}`} className="calendar-day empty"></div>
        );
      }
      
      let days = emptySlots;
      for (let day = 1; day <= daysInMonth; day++) {
        days.push(
            <button disabled={user===null} key={day} onClick={() => handleDayClick(day)} className={((currentYear > today.getFullYear()) ? ("calendar-day") : ((currentYear < today.getFullYear()) ? ("calendar-day-past") : (currentMonth < today.getMonth()) ? ("calendar-day-past") : ((day < currentDate && currentYear == today.getFullYear() && currentMonth == today.getMonth()) ? ("calendar-day-past") : ((day == currentDate && currentMonth == today.getMonth() && currentYear == today.getFullYear()) ? ("calendar-day-today") : ("calendar-day")))))}>
                <div className="task-content">
                    <span className="day-number">{day}</span>
                    {allTasks.includes(renderDate(day, currentMonth+1, currentYear)) && <span className={(day == currentDate && currentMonth == today.getMonth() && currentYear == today.getFullYear()) ? ("white-task-indicator") : ("task-indicator")}> </span>}
                </div>
            </button>
        );
      } 
      return days;
    }
  
  return (
    <div>
        <div className="calendar-container">
        <div className="calendar-navigation">
            <button style={{ fontSize: '20px' }} onClick={prevMonth}>&lt;</button>
            <h1>{monthNames[currentMonth]} {currentYear}</h1>
            <button style={{ fontSize: '20px' }} onClick={nextMonth}>&gt;</button>
        </div>
        <div className="calendar-header">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, index) => (
            <div key={index} className="calendar-day-header">{day}</div>
            ))}
        </div>
        {showToDo && (
            <div className="overlay">
            <div className="modal">
                <ToDo style={{ boxShadow: '0' }} date={selectedDate} />
                <button onClick={closeToDo} className="close-todo">Close</button>
            </div>
            </div>
        )}
        <div className="calendar-days">
            {generateMonth()}
        </div>
        </div>
    </div>
  );
}

export default Calendar;
