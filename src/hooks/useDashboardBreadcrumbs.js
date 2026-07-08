import { useParams } from 'react-router-dom';

export function useDashboardBreadcrumbs(currentLabel) {
  const { junctionId } = useParams();
  const base = `/analysis/${junctionId}`;
  return [
    { label: 'Dashboard', path: base },
    { label: currentLabel },
  ];
}
