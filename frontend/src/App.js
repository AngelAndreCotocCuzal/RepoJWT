import { useCallback, useEffect, useState } from "react";

import "./App.css";
import { createTask, deleteTask, getTasks, login } from "./api";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [search, setSearch] = useState("");
  const [completedFilter, setCompletedFilter] = useState("");
  const [page, setPage] = useState(1);
  const [nextPage, setNextPage] = useState(null);
  const [previousPage, setPreviousPage] = useState(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const loadTasks = useCallback(async (searchValue = search) => {
    try {
      const res = await getTasks({
        page,
        completed: completedFilter,
        search: searchValue.trim(),
      });
      setTasks(res.data.results || []);
      setNextPage(res.data.next);
      setPreviousPage(res.data.previous);
      setError("");
    } catch {
      setError("No se pudo cargar la lista de tareas.");
    }
  }, [page, completedFilter, search]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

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

  const handleSearch = async () => {
    setPage(1);
    await loadTasks(search);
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

        <div className="row gap controls-row">
          <input
            className="input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por titulo"
          />
          <select
            className="input compact"
            value={completedFilter}
            onChange={(e) => {
              setCompletedFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Todos</option>
            <option value="true">Completadas</option>
            <option value="false">Pendientes</option>
          </select>
          <button className="btn" onClick={handleSearch}>
            Buscar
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

        <div className="row gap pager-row">
          <button
            className="btn secondary"
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            disabled={!previousPage}
          >
            Anterior
          </button>
          <span className="page-indicator">Pagina {page}</span>
          <button
            className="btn secondary"
            onClick={() => setPage((prev) => prev + 1)}
            disabled={!nextPage}
          >
            Siguiente
          </button>
        </div>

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
