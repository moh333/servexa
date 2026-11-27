import type { ReactNode } from 'react';
import { Cpu } from 'lucide-react';
import { Card } from '../../../shared/components/ui';
import '../devices.css';

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Card className="devices-empty">
      <span className="devices-empty__icon" aria-hidden="true">
        <Cpu size={24} strokeWidth={1.75} />
      </span>
      <h2 className="devices-empty__title">{title}</h2>
      <p className="devices-empty__description">{description}</p>
      {action}
    </Card>
  );
}
