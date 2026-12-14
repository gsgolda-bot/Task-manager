import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

const emptyForm = {
  title: "",
  description: "",
  priority: "medium",
  dueDate: ""
};

export default function Dashboard() {
  const { user, logout } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("all");

  // Load tasks from backend
  const loadTasks = async () => {
    const { data } = await api.get("/tasks");
    setTasks(data);
  };

  // Load tasks when dashboard opens
  useEffect(() => {
    loadTasks();

    // Real-time connection (backend setup comes on Day 3)
    const socket = io(SOCKET_URL);

    socket.on("connect", () => {
      socket.emit("join", user._id);
    });

    socket.on("tasksChanged", loadTasks);

    return () => socket.disconnect();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Add or update task
  const handleSubmit = async (e) => {
    e.preventDefault();

    const body = {
      ...form,
      dueDate: form.dueDate || undefined
    };

    if (editingId) {
      await api.put(`/tasks/${editingId}`, body);
    } else {
      await api.post("/tasks", body);
    }

    setForm(emptyForm);
    setEditingId(null);
    loadTasks();
  };

  // Edit existing task
  const startEdit = (task) => {
    setEditingId(task._id);

    setForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      dueDate: task.dueDate
        ? task.dueDate.slice(0, 10)
        : ""
    });
  };

  // Change task status
  const changeStatus = async (id, status) => {
    await api.put(`/tasks/${id}`, { status });
    loadTasks();
  };

  // Delete task
  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;

    await api.delete(`/tasks/${id}`);
    loadTasks();
  };

  // Filter tasks
  const shown =
    filter === "all"
      ? tasks
      : tasks.filter((task) => task.status === filter);

  return (
    <div>
      <div className="navbar">
        <h3>✅ Task Manager</h3>

        <div>
          <span>Hi, {user.name}</span>
          <button className="secondary" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      <div className="container">

        {/* Add or edit task form */}
        <form className="card" onSubmit={handleSubmit}>
          <h3>
            {editingId ? "Edit task ✏️" : "New task ➕"}
          </h3>

          <input
            name="title"
            placeholder="Title"
            value={form.title}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
          />

          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <input
            type="date"
            name="dueDate"
            value={form.dueDate}
            onChange={handleChange}
          />

          <button type="submit">
            {editingId ? "Update" : "Add task"}
          </button>

          {editingId && (
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Cancel
            </button>
          )}
        </form>

        {/* Filters and task list */}
        <div>
          <div className="filters">
            {["all", "todo", "in-progress", "done"].map((f) => (
              <button
                key={f}
                className={filter === f ? "" : "secondary"}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="task-list">
            {shown.length === 0 && (
              <p>No tasks here yet 🎉</p>
            )}

            {shown.map((task) => (
              <div
                key={task._id}
                className={`task ${task.status}`}
              >
                <h3>{task.title}</h3>

                <p>{task.description}</p>

                <small>
                  Priority: {task.priority}
                  {task.dueDate &&
                    ` | Due: ${task.dueDate.slice(0, 10)}`}
                </small>

                <div className="actions">
                  <select
                    value={task.status}
                    onChange={(e) =>
                      changeStatus(task._id, e.target.value)
                    }
                  >
                    <option value="todo">To do</option>
                    <option value="in-progress">In progress</option>
                    <option value="done">Done</option>
                  </select>

                  <button
                    className="secondary"
                    onClick={() => startEdit(task)}
                  >
                    Edit
                  </button>

                  <button
                    className="danger"
                    onClick={() => deleteTask(task._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}