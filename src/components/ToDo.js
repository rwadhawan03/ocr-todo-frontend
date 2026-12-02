import React, { useState, useEffect } from "react";
import "./todo/ToDo.css";
import taskIcon from "../img/194-256.webp";
import logoAI from "../img/AI_logo.png"
import { useUser } from '../UserContext.js'; // Adjust the import path as necessary
import { db } from "../firebase";
import MyCustomField from "./todo/MyCustomField.js";
import { helix, dotPulse } from 'ldrs'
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
  const [subjectValue, setSubjectValue] = useState(""); 
  const [bodyValue, setBodyValue] = useState(""); 
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [invalidEmail, setInvalidEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [errorSending, setErrorSending] = useState(false);
  const [invalidSubject, setInvalidSubject] = useState(false);
  const [invalidBody, setInvalidBody] = useState(false);
  const [errorEmail, setErrorEmail] = useState(0);
  const [errorSubject, setErrorSubject] = useState(0);
  const [errorBody, setErrorBody] = useState(0);
  const { user, setUser } = useUser();
  const refRecipient = React.createRef();
  const refSubject = React.createRef();
  const refBody = React.createRef();

  useEffect(() => {
    // createAIemail();
    getFromDatabase();
    helix.register();
    dotPulse.register();
    return () => {
      clearTimeout(hoverTimeout);
    };
  }, [user, hoverTimeout]);

  const createAIemail = async (index) => {
    setShowEmailModal(true);
    setLoading(true); // Activate loading screen  
    try {
      const response = await fetch(`http://10.156.2.167:5000/generate?prompt=${tasks[index].name}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log(data); // Adjusted based on the actual response structure
      setEmailData(data);
      setBodyValue(((data.body === null) ? "" : data.body));
      setSubjectValue(((data.subject === null) ? "" : data.subject));
    } catch (error) {
      setEmailData({"body": "null", "subject": "cors", "prompt": "policy"})
      console.error('Failed to create AI email:', error);
    } finally {
      setLoading(false); // Deactivate loading screen when fetch request completes
    }
  };

  const abortFetching = () => {
    console.log('Now aborting');
    closeEmailModal();
  }

  const closeEmailModal = () => {
    setShowEmailModal(false);
    setEmailData(null);
    setBodyValue("");
    setSubjectValue("");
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

  const handleEmailSend = async () => {
    // Clear the timeout to prevent showing the speech box
    const curRecipientVal = refRecipient.current.getValue();
    const curSubjectVal = refSubject.current.getValue();
    const curBodyVal = refBody.current.getValue();
    console.log(curRecipientVal, curSubjectVal, curBodyVal);
    setInvalidEmail(false);
    setInvalidSubject(false);
    setInvalidBody(false);
    if(!isValidEmail(curRecipientVal)) {
      setInvalidEmail(true);
      setErrorEmail(1);
      console.log("invalid email");
      if(curSubjectVal === "") {
        console.log("invalid subject");
        setInvalidSubject(true);
        setErrorSubject(2);
        if(curBodyVal === "") {
          console.log("invalid body");
          setInvalidBody(true);
          setErrorBody(3);
          const timer = setTimeout(() => {
              setInvalidEmail(false);
              setTimeout(() => {setInvalidSubject(false);}, 750);
              setTimeout(() => {setInvalidBody(false);}, 1500);
          }, 5000);
          return;
        }
        else {
          const timer = setTimeout(() => {
              setInvalidEmail(false);
              setTimeout(() => {setInvalidSubject(false);}, 750);
          }, 5000);
          return;
        }
      }
      else if(curBodyVal === "") {
        console.log("invalid body");
        setInvalidBody(true);
        setErrorBody(2);
        const timer = setTimeout(() => {
            setInvalidEmail(false);
            setTimeout(() => {setInvalidBody(false);}, 750);
          }, 5000);
        return;
      }
      else {
        const timer = setTimeout(() => {
            setInvalidEmail(false);
        }, 5000);
        return;
      }
    }
    else if(curSubjectVal === "") {
      console.log("invalid subject");
      setInvalidSubject(true);
      setErrorSubject(1);
      if(curBodyVal === "") {
        console.log("invalid body");
        setInvalidBody(true);
        setErrorBody(2);
        const timer = setTimeout(() => {
            setInvalidSubject(false);
            setTimeout(() => {setInvalidBody(false);}, 750);
          }, 5000);
        return;
      }
      else {
        const timer = setTimeout(() => {
            setInvalidSubject(false);
        }, 5000);
        return;
      }
    }
    else if(curBodyVal === "") {
      console.log("invalid body");
      setInvalidBody(true);
      setErrorBody(1);
      const timer = setTimeout(() => {
          setInvalidBody(false);
      }, 5000);
      return;
    }
    setErrorEmail(0);
    setErrorSubject(0);
    setErrorBody(0);
    
    const curRecipientNameVal = user.user.displayName;
    // console.log(curRecipientVal);
    // console.log(curSubjectVal);
    // console.log(curBodyVal);
    // console.log(user.user.displayName);
    try {
      const response = await fetch(`http://10.156.2.167:5000/sendEmail?recipient=${curRecipientVal}&recipient_name=${curRecipientNameVal}&subject=${curSubjectVal}&body=${curBodyVal}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log(data); // Adjusted based on the actual response structure
      //ADD SUCCESS MESSAGE
      const timer = setTimeout(() => {
        setEmailSent(true);
      }, 5000);
      setEmailSent(false);
      closeEmailModal();
    } catch (error) {
      // setEmailData({"body": "null", "subject": "cors", "prompt": "policy"})
      // console.error('Failed to create AI email:', error);
      const timer = setTimeout(() => {
        setErrorSending(true);
      }, 5000);
      setErrorSending(false);
    } 
  };

  const isValidEmail = (email) => {
    // Regular expression pattern for validating email addresses
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
  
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
          <div className="modal-content" style={{ paddingBottom: '45px' }}>
            {(loading) ? (
              <center>
                <div style={{ marginBottom: '4vh' }}>
                  <span style={{ fontSize: '25px', fontWeight: 'bold', paddingRight: '5px' }}>Generating Email with AI</span>  
                  <l-dot-pulse
                    size="25"
                    speed="1.3" 
                    color="black" 
                  ></l-dot-pulse>
                </div>
                <br></br>
                <l-helix
                  size="90"
                  speed="2.5" 
                  color="purple" 
                ></l-helix>
                <br></br><br></br><br></br>
                <button className="close-button" onClick={abortFetching}>Close</button>
              </center>
            ) : ((
              <div>
                {emailSent && (
                  <div className="error-message" style={{ top: `45px` }}>
                    <span>Success: Email has been sent!</span>
                    <span className="close-btn" onClick={() => setEmailSent(false)}>x</span>
                  </div>
                )}
                {errorSending && (
                  <div className="error-message" style={{ top: `45px` }}>
                    <span>Error: Email could not be sent</span>
                    <span className="close-btn" onClick={() => setErrorSending(false)}>x</span>
                  </div>
                )}
                {(invalidEmail || invalidSubject || invalidBody) && (
                    <div>
                      {invalidEmail && (
                        <div className="error-message" style={{ top: `${10 + (errorEmail * 35)}px` }}>
                          <span>Error: 'To' field does not contain a valid email address</span>
                          <span className="close-btn" onClick={() => setInvalidEmail(false)}>x</span>
                        </div>
                      )}
                      {invalidSubject && (
                        <div className="error-message" style={{ top: `${10 + (errorSubject * 35)}px` }}>
                          <span>Error: 'Subject' field does not contain a valid value</span>
                          <span className="close-btn" onClick={() => setInvalidSubject(false)}>x</span>
                        </div>
                      )}
                      {invalidBody && (
                        <div className="error-message" style={{ top: `${10 + (errorBody * 35)}px` }}>
                          <span>Error: 'Body' field does not contain a valid value</span>
                          <span className="close-btn" onClick={() => setInvalidBody(false)}>x</span>
                        </div>
                      )}
                    </div>
                )}
                <h2 style={{ fontSize: '25px', fontWeight: 'bold', textAlign: 'center', marginBottom: '2vh  '}}>Email with AI</h2>  
                <h4 style={{ marginBottom: '10px' }}>To:</h4>
                <MyCustomField ref={refRecipient} initialValue=""/>
                <h4 style={{ marginBottom: '10px' }}>Subject:</h4>
                <MyCustomField ref={refSubject} initialValue={subjectValue}/>
                <h4 style={{ marginBottom: '10px' }}>Body:</h4>
                <MyCustomField ref={refBody} initialValue={bodyValue}/>
                <button className="close-button" style={{  right: '24vh' }} onClick={handleEmailSend}>Send Now</button>
                <button className="close-button" style={{  right: '11vh' }} onClick={closeEmailModal}>Schedule</button>
                <button className="close-button" onClick={closeEmailModal}>Close</button>
              </div>
            ))}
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
