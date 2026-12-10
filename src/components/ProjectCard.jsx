import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './SvgSprite.jsx';
import { useContent } from '../context/ContentContext.jsx';

export const ProjectCard = forwardRef(function ProjectCard(
  { project, index = 0, hidden = false, className = 'project reveal' },
  ref
) {
  const { content } = useContent();
  const viewLabel = content.works.viewProjectLabel || 'View project';
  const coverSrc = project.coverImage || `/assets/${project.id}.webp`;

  return (
    <Link
      ref={ref}
      className={className}
      data-category={project.group}
      to={`/works/${project.slug}`}
      hidden={hidden}
      aria-label={`View ${project.name} project`}
    >
      <span className="cover">
        <img src={coverSrc} alt={project.alt || project.name} loading={index < 2 ? 'eager' : 'lazy'} />
        <span className="peek">{viewLabel}</span>
      </span>
      <span className="caption">
        <span>
          <b>{project.name}</b>
          <span className="category">{project.category}</span>
        </span>
        <span className="more"><Icon name="plus" /></span>
      </span>
    </Link>
  );
});
