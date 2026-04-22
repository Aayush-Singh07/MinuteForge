import type { MeetingOutput } from '../../types';

interface Props { output: MeetingOutput; }

export default function ActionItemsTab({ output }: Props) {
  const { action_items } = output;

  const owners = Array.from(new Set(action_items.map(a => a.owner)));
  const unassigned = action_items.filter(a => !a.owner || a.owner.toLowerCase() === 'na' || a.owner.toLowerCase() === 'unassigned').length;

  return (
    <div className="fade-in">
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="mf-table">
          <thead>
            <tr>
              <th style={{ width: '40%' }}>Task</th>
              <th>Owner</th>
              <th>Deadline</th>
              <th>Priority</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {action_items.map((item, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{item.task}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{item.owner}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{item.deadline}</td>
                <td>
                  <span className={`badge ${item.priority.toLowerCase()}`}>
                    {item.priority}
                  </span>
                </td>
                <td>
                  <span className={`badge ${item.status?.toLowerCase() === 'done' ? 'done' : 'text'}`}>
                    {item.status || 'Pending'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        <div style={{ padding: '12px 16px', background: 'var(--bg-base)', borderTop: '1px solid var(--border)', fontSize: 13, color: 'var(--text-secondary)', display: 'flex', gap: 16 }}>
          <span>{action_items.length} tasks</span>
          <span>{owners.length} owners</span>
          {unassigned > 0 && <span>{unassigned} unassigned</span>}
        </div>
      </div>
    </div>
  );
}
