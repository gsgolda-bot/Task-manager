import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
const emptyForm = { title: "", description: "", priority: "medium", dueDate: "" };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false); // is the popup open?
  const [loading, setLoading] = useState(true);

  const loadTasks = async () => {
    try {
      const { data } = await api.get("/tasks");
      setTasks(data);
    } catch (err) {
      // Old/expired login? Send back to login page
      if (err.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
    const socket = io(SOCKET_URL);
    socket.on("connect", () => socket.emit("join", user._id));
    socket.on("tasksChanged", loadTasks);
    return () => socket.disconnect();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const body = { ...form, dueDate: form.dueDate || undefined };
    if (editingId) {
      await api.put(`/tasks/${editingId}`, body);
    } else {
      await api.post("/tasks", body);
    }
    closeForm();
    loadTasks();
  };

  const startEdit = (task) => {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
    });
    setShowForm(true);
  };

  const changeStatus = async (id, status) => {
    await api.put(`/tasks/${id}`, { status });
    loadTasks();
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    await api.delete(`/tasks/${id}`);
    loadTasks();
  };

  const shown = filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <div>
      <div className="navbar">
        <h3>Task Manager</h3>
        <div>
          <span className="hello">Hi, {user.name}</span>
          <button className="secondary" onClick={logout}>Logout</button>
        </div>
      </div>

      <div className="container">
        {/* Filters */}
        <div className="filters">
          {["all", "todo", "in-progress", "done"].map((f) => (
            <button key={f} className={filter === f ? "" : "secondary"} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>

        {/* Task list (first thing you see) */}
        <div className="task-list">
          {loading && <p>Loading your tasks...</p>}
          {!loading && shown.length === 0 && <p>No tasks here yet. Tap the + button! ✨</p>}
          {shown.map((task) => (
            <div key={task._id} className={`task ${task.status}`}>
              <h3>{task.title}</h3>
              <p>{task.description}</p>
              <small>
                Priority: {task.priority}
                {task.dueDate && ` | Due: ${task.dueDate.slice(0, 10)}`}
              </small>
              <div className="actions">
                <select value={task.status} onChange={(e) => changeStatus(task._id, e.target.value)}>
                  <option value="todo">To do</option>
                  <option value="in-progress">In progress</option>
                  <option value="done">Done</option>
                </select>
                <button className="secondary" onClick={() => startEdit(task)}>Edit</button>
                <button className="danger" onClick={() => deleteTask(task._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* The round + button (bottom-right corner) */}
      <button className="fab" onClick={() => setShowForm(true)} aria-label="Add task">+</button>

      {/* Popup form */}
      {showForm && (
        <div className="overlay" onClick={closeForm}>
          <form className="card modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
            <h3>{editingId ? "Edit task" : "New task ➕"}</h3>
            <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
            <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} />
            <select name="priority" value={form.priority} onChange={handleChange}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
            <button type="submit">{editingId ? "Update" : "Add task"}</button>
            <button type="button" className="secondary" onClick={closeForm}>Cancel</button>
          </form>
        </div>
      )}
    </div>
  );
}