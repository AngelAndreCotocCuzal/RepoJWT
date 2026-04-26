import { useEffect, useState } from "react";

import "./App.css";
import { createTask, deleteTask, getTasks, login } from "./api";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const res = await getTasks();
      setTasks(res.data);
      setError("");
    } catch {
      setError("No se pudo cargar la lista de tareas.");
    }
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      setError("Ingresa un titulo antes de agregar.");
      return;
    }

    try {
      await createTask({ title: title.trim() });
      setTitle("");
      setError("");
      await loadTasks();
    } catch (err) {
      const message =
        err?.response?.data?.title?.[0] || "No se pudo crear la tarea.";
      setError(message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTask(id);
      setError("");
      await loadTasks();
    } catch {
      setError("No se pudo eliminar la tarea.");
    }
  };

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setError("Ingresa usuario y contrasena para generar JWT.");
      return;
    }

    try {
      const res = await login(username.trim(), password);
      localStorage.setItem("token", res.data.access);
      setError("JWT guardado en localStorage.");
    } catch {
      setError("Credenciales invalidas para JWT.");
    }
  };

  return (
    <div className="app-shell">
      <main className="task-card">
        <h1>Lista de tareas</h1>
        <p className="subtitle">Django REST + React</p>

        <div className="row gap">
          <input
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Escribe una tarea"
          />
          <button className="btn" onClick={handleCreate}>
            Agregar
          </button>
        </div>

        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id} className="task-item">
              <span>{task.title}</span>
              <button className="btn danger" onClick={() => handleDelete(task.id)}>
                X
              </button>
            </li>
          ))}
        </ul>

        <section className="jwt-box">
          <h2>JWT</h2>
          <div className="row">
            <input
              className="input"
              placeholder="Usuario"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <input
              className="input"
              type="password"
              placeholder="Contrasena"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button className="btn" onClick={handleLogin}>
              Guardar Token
            </button>
          </div>
        </section>

        {error && <p className="message">{error}</p>}
      </main>
    </div>
  );
}

export default App;
