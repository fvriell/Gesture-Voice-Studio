import React from 'react';

interface StatusBadgeProps {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  active,
  activeLabel = 'Aktif',
  inactiveLabel = 'Nonaktif',
}) => (
  <span className="inline-flex items-center gap-1.5 text-xs font-medium">
    <span className={`w-2 h-2 rounded-full ${active ? 'bg-emerald-500' : 'bg-rose-500'}`} />
    {active ? activeLabel : inactiveLabel}
  </span>
);
