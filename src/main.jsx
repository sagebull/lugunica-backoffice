import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { apiRequest } from "./api.js";
import { filterProjects } from "./filter-projects.mjs";

function ProjectCard({ project }) {
  const projectId = project._id || project.id;
  const displayId = projectId ? String(projectId).slice(-6) : "";

  return (
    <article className="project-card">
      <div className="project-card-top">
        <span className="project-card-crest" aria-hidden="true">✧</span>
        <span className="project-card-label">REGISTRO REAL</span>
        <span className="project-card-menu" aria-hidden="true">✦</span>
      </div>
      <h3 className="project-title">{project.title || "Proyecto sin titulo"}</h3>
      <p className="project-description">{project.description || ""}</p>
      <div className="technology-list">
        {(Array.isArray(project.technologies) ? project.technologies : []).map((technology, index) => (
          <span className="technology-badge" key={`${technology}-${index}`}>{technology}</span>
        ))}
      </div>
      {project.repository && (
        <a className="repository-link" href={project.repository} target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true">↗</span> Ver repositorio
        </a>
      )}
      <div className="project-card-footer">
        <span className="project-card-id">{displayId ? `REGISTRO ${displayId}` : "REGISTRO"}</span>
        <div className="project-actions">
          <button className="edit-project" type="button" onClick={() => window.editProject(projectId)}>
            Editar
          </button>
          <button
            className="delete-project"
            type="button"
            onClick={() => window.removeProject(projectId, project.title || "este proyecto")}
          >
            Eliminar
          </button>
        </div>
      </div>
    </article>
  );
}

function ProjectList() {
  const [projects, setProjects] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const filteredProjects = useMemo(() => filterProjects(projects, query), [projects, query]);

  async function refreshProjects() {
    setLoading(true);
    try {
      const result = await apiRequest("/projects", {}, true);
      const records = Array.isArray(result) ? result : result?.projects;
      if (!Array.isArray(records)) {
        throw new Error("La respuesta de proyectos no tiene el formato esperado.");
      }
      setProjects(records);
      document.getElementById("home-message").hidden = true;
    } catch (error) {
      if (localStorage.getItem("authToken")) {
        window.setHomeMessage(error.message || "No fue posible cargar los proyectos.");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    window.refreshProjects = refreshProjects;
    refreshProjects();
    return () => {
      delete window.refreshProjects;
    };
  }, []);

  useEffect(() => {
    document.getElementById("project-count").textContent = String(projects.length).padStart(2, "0");
  }, [projects]);

  return (
    <>
      <label className="project-search">
        <span>Buscar proyectos</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Nombre, descripcion o tecnologia..."
          aria-label="Buscar proyectos por nombre, descripcion o tecnologia"
        />
      </label>
      {loading ? (
        <p className="search-status" role="status">Consultando el archivo real...</p>
      ) : filteredProjects.length > 0 ? (
        <div className="project-grid" aria-live="polite">
          {filteredProjects.map((project, index) => (
            <ProjectCard key={project._id || project.id || `${project.title}-${index}`} project={project} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-crest" aria-hidden="true">✧</span>
          <h3>{query.trim() ? "No se encontraron proyectos" : "Aun no hay registros"}</h3>
          <p>
            {query.trim()
              ? "Prueba con otro nombre, descripcion o tecnologia."
              : "Tu primera aventura puede empezar con un nuevo proyecto."}
          </p>
          {!query.trim() && (
            <a className="text-action" href="#new-project">
              Crear el primer proyecto <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById("project-app")).render(<ProjectList />);
