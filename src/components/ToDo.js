import React, { useState, useEffect } from 'react';
import './todo/ToDo.css';
import taskIcon from '../img/194-256.webp';
import { db } from "../firebase";
import { collection, query, orderBy, getDocs, onSnapshot, addDoc, setDoc, deleteDoc, doc } from 'firebase/firestore';

const q = query(collection(db, 'todoStorage'), orderBy('timestamp', 'desc'));

function App() {
  const [tasks, setTasks] = useState([]);
  const [editIndex, setEditIndex] = useState(-1);
  const [editValue, setEditValue] = useState('');
  const [newTask, setNewTask] = useState('');
  const [input, setInput] = useState('');
  const [extractedNumber, setExtractedNumber] = useState(null);

  useEffect(() => {
    getFromDatabase();
  }, []);

  const getFromDatabase = async () => {
    const querySnapshot = await getDocs(collection(db, "todoStorage"));
    querySnapshot.forEach((doc) => {
      // console.log("here")
      // console.log(`${doc.id} => ${doc.data()}`);
      // console.log(`${doc.data().tasks}`)
      // var number = 0;
      for (const [key, value] of Object.entries(doc.data())) {
        // const regex = /(\d+)$/;
        // const match = key.toString().match(regex);
        // if (match) {
        //   var temp = parseInt(match[0], 10); // Convert matched string to number
        //   if(number < temp) {
        //     number = temp;
        //   }
        // }
        // console.log(`${key}: ${value}`);
        const updatedTasks = [...tasks, { name: value.toString(), completed: false }];
        setTasks(updatedTasks);
        setNewTask('');
        setInput('')
        break;
      }
      // setExtractedNumber(number);
    });
  }

  const addTask = async () => {
    if (newTask.trim() !== '') {
      const updatedTasks = [...tasks, { name: newTask, completed: false }];
      setTasks(updatedTasks);
      await setDoc(doc(db, "todoStorage"), {
        taskupdate: updatedTasks.name,
      });
      setNewTask('');
      setInput('')
    }
  };

  const toggleAllTasks = () => {
    // Check if all tasks are completed
    const areAllCompleted = tasks.length > 0 && tasks.every(task => task.completed);
    // Toggle all tasks to the opposite completion state
    const updatedTasks = tasks.map(task => ({ ...task, completed: !areAllCompleted }));
    setTasks(updatedTasks);
  };

  const startEditing = (index) => {
    setEditIndex(index);
    setEditValue(tasks[index].name);
  };

  const saveEdit = (index) => {
    const updatedTasks = tasks.map((task, i) =>
      i === index ? { ...task, name: editValue } : task
    );
    setTasks(updatedTasks);
    setEditIndex(-1);
    setEditValue('');
  };

  const deleteTask = (index) => {
    const updatedTasks = tasks.filter((_, i) => i !== index);
    setTasks(updatedTasks);
    // deleteDoc(doc(db, "todoStorage", index));
  };

  const completeTask = (index) => {
    const updatedTasks = tasks.map((task, i) =>
      i === index ? { ...task, completed: !task.completed } : task
    );
    setTasks(updatedTasks);
  };

  return (
    <div>
      <div className="app">
        <div className='taskTitle'>
          <img src={taskIcon} style={{ width: '75px', height: '75px', marginBottom: '15px' }} alt='taskIcon'/>
          <h1>Task List</h1>
        </div>
        <div>
          <input
            type="text"
            className='inputTask'
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a new task"
          />
          <button onClick={addTask}>Add Task</button>
          <div className="task-header">
            <div className="header-checkbox">
              <input
                type="checkbox"
                onChange={toggleAllTasks}
                checked={tasks.length > 0 && tasks.every(task => task.completed)}
              />
            </div>
            <div className="header-title">Task</div>
            <div className="header-actions">Actions</div>
          </div>
          <hr></hr>
          {tasks.length === 0 ? (
            <div className="no-tasks">No Task for the Day</div>
          ) : (
            <ul className='todo'>
              {tasks.map((task, index) => (
                <li key={index} className="task-item">
                  <div className="task-info">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => completeTask(index)}
                    />
                    {editIndex === index ? (
                      <input
                        type="text"
                        value={editValue}
                        className='inputEditTask'
                        onChange={(e) => setEditValue(e.target.value)}
                      />
                    ) : (
                      <span className={task.completed ? 'completed task-text' : 'task-text'}>
                        {task.name}
                      </span>
                    )}
                  </div>
                  <div className="task-actions">
                    {editIndex === index ? (
                      <button className="save" onClick={() => saveEdit(index)}>Save</button>
                    ) : (
                      <button className="edit" onClick={() => startEditing(index)}>Edit</button>
                    )}
                    <button className="delete" onClick={() => deleteTask(index)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
