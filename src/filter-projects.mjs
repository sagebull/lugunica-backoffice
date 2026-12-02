export function filterProjects(projects, query) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return projects;

  return projects.filter((project) => {
    const searchableText = [
      project.title,
      project.description,
      ...(Array.isArray(project.technologies) ? project.technologies : [])
    ].filter(Boolean).join(" ").toLocaleLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}
