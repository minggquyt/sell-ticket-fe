import type { ReactNode } from 'react';

/** Page header shared by the admin pages (Figma frames 14/17/18). */
export function AdminPageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  actions?: ReactNode;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 16,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        <span className="admin-eyebrow">{eyebrow}</span>
        <h1 className="admin-page-title">{title}</h1>
        <p className="admin-page-subtitle">{subtitle}</p>
      </div>
      {actions && (
        <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>{actions}</div>
      )}
    </div>
  );
}
