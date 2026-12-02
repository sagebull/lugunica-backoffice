import assert from "node:assert/strict";
import { test } from "node:test";
import { filterProjects } from "./filter-projects.mjs";

const projects = [
  { title: "Archivo Real", description: "Panel de aventuras", technologies: ["React", "CSS"] },
  { title: "Api del reino", description: "Servicio de datos", technologies: ["Node.js"] }
];

test("filters projects case-insensitively by title, description, or technology", () => {
  assert.deepEqual(filterProjects(projects, "REACT"), [projects[0]]);
  assert.deepEqual(filterProjects(projects, "datos"), [projects[1]]);
});

test("returns all projects for a blank query and no projects for a miss", () => {
  assert.deepEqual(filterProjects(projects, "  "), projects);
  assert.deepEqual(filterProjects(projects, "sin coincidencia"), []);
});
