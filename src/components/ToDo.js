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
    const allTasks = querySnapshot.docs.map(doc => {
      const docData = doc.data();
      return {
        id: doc.id, // It's useful to have the document ID for key prop or other operations
        name: docData.name, // Assuming 'task' key exists. Change 'task' to 'name' if your field is named 'name'
        completed: docData.completed
      };
    });
  
    setTasks(allTasks); // Update the tasks state with all tasks at once
    // It might not be appropriate to reset these here, depends on your application logic
    setNewTask('');
    setInput('');
  };

  const addTask = async () => {
    if (newTask.trim() !== '') {
      var uid = "id" + Math.random().toString(16).slice(2)
      const updatedTasks = [...tasks, { id: uid, name: newTask, completed: false }];
      setTasks(updatedTasks);
      await setDoc(doc(db, "todoStorage", uid.toString()), {
        name: newTask,
        completed: false
      });
      setNewTask('');
      setInput('')
    }
  };

  const toggleAllTasks = async () => {
    // Check if all tasks are completed
    const areAllCompleted = tasks.length > 0 && tasks.every(task => task.completed);
  
    // Toggle all tasks to the opposite completion state and update them in Firestore
    const tasksPromises = tasks.map(async (task) => {
      const taskRef = doc(db, "todoStorage", task.id); // Correct reference to the document
      await setDoc(taskRef, { ...task, completed: !areAllCompleted }, { merge: true }); // Merge to avoid overwriting other fields
    });
  
    // Wait for all Firestore updates to complete
    await Promise.all(tasksPromises);
  
    // Update local state to reflect the changes
    setTasks(tasks.map(task => ({ ...task, completed: !areAllCompleted })));
  };
  

  const startEditing = (index) => {
    setEditIndex(index);
    setEditValue(tasks[index].name);
  };

  const saveEdit = async (index) => {
    const updatedTasks = tasks.map((task, i) =>
      i === index ? { ...task, name: editValue } : task
    );
    setTasks(updatedTasks);
    await setDoc(doc(db, "todoStorage", tasks[index].id), {
      id: tasks[index].id,
      name: editValue,
      completed: tasks[index].completed
    });
    setEditIndex(-1);
    setEditValue('');
  };

  const deleteTask = (index) => {
    const updatedTasks = tasks.filter((_, i) => i !== index);
    setTasks(updatedTasks);
    deleteDoc(doc(db, "todoStorage", tasks[index].id));
  };

  const completeTask = async (index) => {
    const updatedTasks = tasks.map((task, i) =>
      i === index ? { ...task, completed: !task.completed } : task
    );
    setTasks(updatedTasks);
    await setDoc(doc(db, "todoStorage", tasks[index].id), {
      id: tasks[index].id,
      name: tasks[index].name,
      completed: !tasks[index].completed
    });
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
