import { Project } from '../../api/api.types';
import { Message } from '../../components/Message';
import { ProjectCard } from './ProjectCard';

interface ProjectListProps {
  projects: Project[];
  onOpen: (project: Project) => void;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

export function ProjectList({ projects, onOpen, onEdit, onDelete }: ProjectListProps) {
  if (projects.length === 0) {
    return <Message text="No projects yet. Create the first one to start tracking it." />;
  }
  return (
    <>
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
          onOpen={() => onOpen(project)}
          onEdit={() => onEdit(project)}
          onDelete={() => onDelete(project)}
        />
      ))}
    </>
  );
}
