import React, { useState, useEffect } from "react";
import "./todo/ToDo.css";
import taskIcon from "../img/194-256.webp";
import logoAI from "../img/AI_logo.png"
import { useUser } from '../UserContext.js'; // Adjust the import path as necessary
import { db } from "../firebase";
import MyCustomField from "./todo/MyCustomField.js";
import {
  collection,
  getDocs,
  setDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

function getDate() {
  const today = new Date();
  const month = today.getMonth() + 1;
  const year = today.getFullYear();
  const date = today.getDate();
  return `${month}/${date}/${year}`;
}

function App({date}) {
  const [tasks, setTasks] = useState([]);
  const [editIndex, setEditIndex] = useState(-1);
  const [editValue, setEditValue] = useState("");
  const [newTask, setNewTask] = useState("");
  const [input, setInput] = useState("");
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [approvalTasks, setApprovalTasks] = useState([]);
  const [approvalEditIndex, setApprovalEditIndex] = useState(-1);
  const [approvalEditValue, setApprovalEditValue] = useState("");
  const [oldTask, setOldTask] = useState("");
  const [showSpeechBox, setShowSpeechBox] = useState(false);
  const [hoverTimeout, setHoverTimeout] = useState(null);
  const [loading, setLoading] = useState(false); 
  const [emailData, setEmailData] = useState(null); 
  const [subjectValue, setSubjectValue] = useState(null); 
  const [bodyValue, setBodyValue] = useState(null); 
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const { user, setUser } = useUser();


  // console.log(date);

  useEffect(() => {
    // createAIemail();
    getFromDatabase();
    return () => {
      clearTimeout(hoverTimeout);
    };
  }, [user, hoverTimeout]);

  const createAIemail = async (index) => {
    setShowEmailModal(true);
    setLoading(true); // Activate loading screen  
    try {
      const response = await fetch(`http://10.0.0.81:5000/generate?prompt=${tasks[index].name}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log(data); // Adjusted based on the actual response structure
      setEmailData(data);
      setBodyValue(data.body);
      setSubjectValue(data.subject);
    } catch (error) {
      setEmailData({"body": "null", "subject": "cors", "prompt": "policy"})
      console.error('Failed to create AI email:', error);
    } finally {
      setLoading(false); // Deactivate loading screen when fetch request completes
    }
  };

  const closeEmailModal = () => {
    setShowEmailModal(false);
    setEmailData(null);
  }

  const handleMouseEnter = (index) => {
    // Set a timeout to show the speech box after a delay
    setHoveredIndex(index);
    const timeout = setTimeout(() => {
      setShowSpeechBox(true);
    }, 300); // Adjust the delay time as needed (in milliseconds)
    setHoverTimeout(timeout);
  };

  const handleMouseLeave = () => {
    // Clear the timeout to prevent showing the speech box
    setHoveredIndex(null);
    clearTimeout(hoverTimeout);
    setShowSpeechBox(false);
  };
  

  const getFromDatabase = async () => {
    var queryUrl = "todoStorage/" + (user.user.uid).toString() + "/tasks"
    const querySnapshot = await getDocs(collection(db, queryUrl));
    let allTasks = querySnapshot.docs.map(doc => {
      const docData = doc.data();
      return {
        id: docData.id,
        name: docData.name, // Assuming 'task' key exists. Adjust if necessary.
        completed: docData.completed,
        timestamp: docData.timestamp,
        applyAI: docData.applyAI
      };
    });
  
    // Filter tasks for approval (IDs start with "python")
    // console.log(getDate())
    allTasks = allTasks.filter(task => task.timestamp === date);
    const filteredApprovalTasks = allTasks.filter(task => task.id.startsWith("python"));
    // Remove approval tasks from the main tasks list
    const filteredTasks = allTasks.filter(task => !task.id.startsWith("python"));
  
    // Update state variables accordingly
    // console.log(filteredTasks)
    setApprovalTasks(filteredApprovalTasks);
    setTasks(filteredTasks); // Now only contains tasks not starting with "python"
  
    // Reset input fields if necessary
    setNewTask("");
    setInput("");
  };

  const addTask = async () => {
    if (newTask.trim() !== "") {
      var uid = "id" + Math.random().toString(16).slice(2);
      var queryUrl = "todoStorage/" + (user.user.uid).toString() + "/tasks"

      console.log(newTask);
      console.log(newTask.toLowerCase().includes("email"));
      let applyAIval = false;
      if(newTask.toLowerCase().includes("email")) {
        applyAIval = true;
      }
      console.log(applyAIval);

      const updatedTasks = [
        ...tasks,
        { id: uid, name: newTask, completed: false, timestamp: date, applyAI: applyAIval},
      ];
      setTasks(updatedTasks);
      await setDoc(doc(db, queryUrl, uid.toString()), {
        id: uid,
        name: newTask,
        completed: false,
        timestamp: date, 
        applyAI: applyAIval
      });
      setNewTask("");
      setInput("");
    }
  };

  const toggleAllTasks = async () => {
    // Check if all tasks are completed
    const areAllCompleted =
      tasks.length > 0 && tasks.every((task) => task.completed);
    var queryUrl = "todoStorage/" + (user.user.uid).toString() + "/tasks"

    // Toggle all tasks to the opposite completion state and update them in Firestore
    const tasksPromises = tasks.map(async (task) => {
      const taskRef = doc(db, queryUrl, task.id); // Correct reference to the document
      await setDoc(
        taskRef,
        { ...task, completed: !areAllCompleted },
        { merge: true }
      ); // Merge to avoid overwriting other fields
    });

    // Wait for all Firestore updates to complete
    await Promise.all(tasksPromises);

    // Update local state to reflect the changes
    setTasks(tasks.map((task) => ({ ...task, completed: !areAllCompleted })));
  };

  const startEditing = (index) => {
    setEditIndex(index);
    setEditValue(tasks[index].name);
  };

  const startApprovalEditing = (index) => {
    setApprovalEditIndex(index); // Set the index of the task being edited
    setApprovalEditValue(approvalTasks[index].name); // Set the initial value for editing
  };

  const saveEdit = async (index) => {
    var queryUrl = "todoStorage/" + (user.user.uid).toString() + "/tasks"

    const updatedTasks = tasks.map((task, i) =>
      i === index ? { ...task, name: editValue } : task
    );
    setTasks(updatedTasks);
    await setDoc(doc(db, queryUrl, tasks[index].id), {
      id: tasks[index].id,
      name: editValue,
      completed: tasks[index].completed,
      timestamp: tasks[index].timestamp,
      applyAI: tasks[index].applyAI
    });
    setEditIndex(-1);
    setEditValue("");
  };

  const cancelEdit = async (index) => {
    setEditIndex(-1);
    setEditValue(oldTask);
  };

  const saveApprovalEdit = async (index) => {
    // Assuming you want to update the task's name with approvalEditValue and then move it to the regular tasks
    const taskToUpdate = { ...approvalTasks[index], name: approvalEditValue };
  
    // Update the task in Firestore
    var queryUrl = "todoStorage/" + (user.user.uid).toString() + "/tasks"

    await deleteDoc(doc(db, queryUrl, taskToUpdate.id));
    const modifiedId = taskToUpdate.id.replace("python", "");
    taskToUpdate.id = modifiedId;
    await setDoc(doc(db, queryUrl, modifiedId), taskToUpdate);
  
    // Remove the task from the local approvalTasks state
    const filteredApprovalTasks = approvalTasks.filter((_, i) => i !== index);
    setApprovalTasks(filteredApprovalTasks);
  
    // Add the updated task to the regular tasks state
    setTasks(prevTasks => [...prevTasks, taskToUpdate]);
  
    // Reset editing indices and values
    setApprovalEditIndex(-1);
    setApprovalEditValue("");
  };

  const saveRightAway = async (index) => {
    // Assuming you want to update the task's name with approvalEditValue and then move it to the regular tasks
    // console.log(approvalTasks[index].name)
    const taskToUpdate = { ...approvalTasks[index], name: approvalTasks[index].name };
  
    var queryUrl = "todoStorage/" + (user.user.uid).toString() + "/tasks"
    // Update the task in Firestore
    await deleteDoc(doc(db, queryUrl, taskToUpdate.id));
    const modifiedId = taskToUpdate.id.replace("python", "");
    taskToUpdate.id = modifiedId;
    await setDoc(doc(db, queryUrl, modifiedId), taskToUpdate);
  
    // Remove the task from the local approvalTasks state
    const filteredApprovalTasks = approvalTasks.filter((_, i) => i !== index);
    setApprovalTasks(filteredApprovalTasks);
  
    // Add the updated task to the regular tasks state
    setTasks(prevTasks => [...prevTasks, taskToUpdate]);
  
    // Reset editing indices and values
    setApprovalEditIndex(-1);
    setApprovalEditValue("");
  };

  const deleteTask = (index) => {
    var queryUrl = "todoStorage/" + (user.user.uid).toString() + "/tasks"
    const updatedTasks = tasks.filter((_, i) => i !== index);
    setTasks(updatedTasks);
    deleteDoc(doc(db, queryUrl, tasks[index].id));
    setEditIndex(-1);
    setEditValue("");
  };

  const deleteApprovalTask = async (index) => {
    const taskToDelete = approvalTasks[index];
    var queryUrl = "todoStorage/" + (user.user.uid).toString() + "/tasks"
    // console.log(taskToDelete.id)
    await deleteDoc(doc(db, queryUrl, taskToDelete.id)); // Delete the task from Firestore
  
    const updatedApprovalTasks = approvalTasks.filter((_, i) => i !== index);
    setApprovalTasks(updatedApprovalTasks); // Update the local state
    setEditIndex(-1);
    setEditValue("");
  };

  const completeTask = async (index) => {
    var queryUrl = "todoStorage/" + (user.user.uid).toString() + "/tasks"
    const updatedTasks = tasks.map((task, i) =>
      i === index ? { ...task, completed: !task.completed } : task
    );
    setTasks(updatedTasks);
    await setDoc(doc(db, queryUrl, tasks[index].id), {
      id: tasks[index].id,
      name: tasks[index].name,
      completed: !tasks[index].completed,
      timestamp: tasks[index].timestamp,
      applyAI: tasks[index].applyAI
    });
  };

  return (
    <div>
      <div className="app">
        <div className="taskTitle">
          <img
            src={taskIcon}
            style={{ width: "75px", height: "75px", marginBottom: "15px" }}
            alt="taskIcon"
          />
          <h1>Task List</h1>
        </div>
        <div>
          <input
            type="text"
            className="inputTask"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a new task"
          />
          <button disabled={user===null} className="approval-button" onClick={addTask}>Add Task</button>
          <button 
            disabled={user===null} 
            onClick={() => setShowApprovalModal(true)} 
            className={`approval-button ${approvalTasks.length > 0 ? 'blinking-button' : ''}`}
          >
            Approvals
          </button>
          <div className="task-header">
            <div className="header-checkbox">
              <input
                type="checkbox"
                onChange={toggleAllTasks}
                checked={
                  tasks.length > 0 && tasks.every((task) => task.completed)
                }
              />
            </div>
            <div className="header-title">Task</div>
            <div className="header-actions">Actions</div>
          </div>
          <hr style={{ color: "black" }}></hr>
          {tasks.length === 0 ? (
            <div className="no-tasks">No Task for the Day</div>
          ) : (
            <ul className="todo">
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
                        className="inputEditTask"
                        onChange={(e) => setEditValue(e.target.value)}
                      />
                    ) : (
                      <span
                        className={
                          task.completed ? "completed task-text" : "task-text"
                        }
                      >
                        {task.name}
                      </span>
                    )}
                  </div>
                  <div className="task-actions">
                    {(tasks[index].applyAI) && (
                      <div>
                        <div className="logoAIcontainer" onClick={() => createAIemail(index)}>
                          <img
                            className="logoAI"
                            src={logoAI}
                            alt="logoAI"
                            onMouseEnter={() => {handleMouseEnter(index)}}
                            onMouseLeave={handleMouseLeave}
                          />
                          {hoveredIndex === index && showSpeechBox && (
                            <div className="speechBox">
                              Try Email with <b>AI</b>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    {editIndex === index ? (
                      <div>
                        <button className="save" onClick={() => saveEdit(index)}>
                          Save
                        </button>
                        <button className="save" onClick={() => cancelEdit(index)}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        className="edit"
                        onClick={() => startEditing(index)}
                      >
                        Edit
                      </button>
                    )}
                    <button
                      className="delete"
                      onClick={() => deleteTask(index)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {showEmailModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 style={{ textAlign: 'center' }}>Email with AI</h2>
            <br></br>
            {(loading) ? (
              <div>loading</div>
            ) : (
              <div>
                <h4 style={{ marginBottom: '10px' }}>Recipient:</h4>
                <MyCustomField initialValue=""/>
                <h4 style={{ marginBottom: '10px' }}>Subject:</h4>
                <MyCustomField initialValue={subjectValue}/>
                <h4 style={{ marginBottom: '10px' }}>Body:</h4>
                <MyCustomField initialValue={bodyValue}/>
              </div>
            )}
            <button className="accept-button" onClick={closeEmailModal}>Accept</button>
            <button className="close-button" onClick={closeEmailModal}>Close</button>
          </div>
        </div>
      )}
      {showApprovalModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 style={{ textAlign: 'center' }}>Pending Approvals</h2>
            <div className="task-header approval-task-header">
              <div className="approval-header-title">Task</div>
              <div className="approval-header-actions">Actions</div>
            </div>
            <hr></hr>
            {approvalTasks.length === 0 ? (
              <div className="no-tasks-approvals">No Pending Tasks for the Day</div>
            ) : (
              <ul className="todo">
                {approvalTasks.map((task, index) => (
                  <li key={index} className="task-item">
                    <div className="task-info approval-task-item">
                      {approvalEditIndex === index ? (
                        <input
                          type="text"
                          value={approvalEditValue}
                          className="inputEditTask"
                          onChange={(e) => setApprovalEditValue(e.target.value)}
                        />
                      ) : (
                        <span
                          className="task-text"
                        >
                          {task.name}
                        </span>
                      )}
                    </div>
                    <div className="task-actions">
                      <button className="save" onClick={(approvalEditIndex == -1) ? () => saveRightAway(index) : () => saveApprovalEdit(index)}>
                        Save
                      </button>
                      {(approvalEditIndex !== index) && (
                        <button
                          className="edit"
                          onClick={() => startApprovalEditing(index)}
                        >
                          Edit
                        </button>
                      )}
                      <button
                        className="delete"
                        onClick={() => deleteApprovalTask(index)}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <br></br>
            <button className="close-button" onClick={() => setShowApprovalModal(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
