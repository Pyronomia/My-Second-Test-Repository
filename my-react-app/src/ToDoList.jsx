import React, { useState } from "react";

function ToDoList() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");

  function handleInputChange(e) {
    setNewTask(e.target.value);
  }
  function addTask() {
    if (newTask.trim() !== "") {
      setTasks((t) => [...t, newTask]);
    }

    setNewTask("");
  }
  function deleteTask(index) {
    const updatedTasks = tasks.filter((_, i) => i !== index);
    setTasks(updatedTasks);
  }
  function moveTaskUp(index) {
    if (index > 0) {
      const updatedTasks = [...tasks];
      [updatedTasks[index], updatedTasks[index - 1]] = [
        updatedTasks[index - 1],
        updatedTasks[index],
      ];
      setTasks(updatedTasks);
    }
  }
  function moveTaskDown(index) {
    if (index < tasks.length - 1) {
      const updatedTasks = [...tasks];
      [updatedTasks[index], updatedTasks[index + 1]] = [
        updatedTasks[index + 1],
        updatedTasks[index],
      ];
      setTasks(updatedTasks);
    }
  }

  return (
    <>
      <div className="flex flex-col items-center gap-10">
        <h1 className="text-5xl text-white font-bold text-center">
          To-Do-List
        </h1>

        <div className="flex gap-2">
          <input
            type="text"
            value={newTask}
            className="bg-white border rounded-sm p-0.5  "
            placeholder="Enter a task..."
            onChange={handleInputChange}
          />
          <button
            className="bg-green-400 text-white px-2 py-0.75 rounded-sm"
            onClick={addTask}
          >
            Add
          </button>
        </div>

        <ol className="flex flex-col gap-2">
          {tasks.map((task, index) => (
            <li
              key={index}
              className="bg-white min-w-[20rem] p-2 flex  gap-2 justify-center items-center rounded-xl"
            >
              <span className="flex-1 text-center">{task}</span>
              <button
                className="bg-red-500 p-1.5 text-[0.8rem] rounded-sm"
                onClick={() => deleteTask(index)}
              >
                Delete
              </button>
              <button
                className="bg-blue-600 p-1.5 text-[0.8rem] rounded-sm"
                onClick={() => moveTaskUp(index)}
              >
                UP
              </button>
              <button
                className="bg-blue-600 p-1.5 text-[0.8rem] rounded-sm"
                onClick={() => moveTaskDown(index)}
              >
                DOWN
              </button>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

export default ToDoList;
