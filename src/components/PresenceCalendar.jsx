import './PresenceCalendar.css';

// Lundi-based abbreviations
const daysOfWeek = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

const PresenceCalendar = ({ employee, presences, month, year, onClose }) => {
  const today = new Date();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // Map date ISO -> statut (present/absent)
  const statusByDate = new Map();
  presences.forEach((record) => {
    if (!record?.date || !record.presences) return;
    const recordDate = new Date(record.date);
    if (recordDate.getMonth() !== month || recordDate.getFullYear() !== year) return;
    const employeePresence = record.presences.find((p) => p.employeId === employee.id);
    if (!employeePresence) return;
    statusByDate.set(record.date, employeePresence.present ? 'present' : 'absent');
  });

  const days = [];
  // Padding pour commencer au bon jour de la semaine (Lundi = 0)
  const startOffset = (firstDay.getDay() + 6) % 7;
  for (let i = 0; i < startOffset; i += 1) {
    days.push({ label: '', type: 'empty' });
  }

  for (let d = 1; d <= lastDay.getDate(); d += 1) {
    const dateObj = new Date(year, month, d);
    const iso = dateObj.toISOString().split('T')[0];
    const isFuture = dateObj > today;
    const isToday =
      dateObj.getDate() === today.getDate() &&
      dateObj.getMonth() === today.getMonth() &&
      dateObj.getFullYear() === today.getFullYear();
    const status = statusByDate.get(iso);
    days.push({
      label: d,
      type: isFuture ? 'future' : status || 'none',
      isToday,
    });
  }

  return (
    <div className="presence-calendar-backdrop" onClick={onClose}>
      <div
        className="presence-calendar-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="presence-calendar-header">
          <div>
            <div className="calendar-title">{employee.nom}</div>
            <div className="calendar-subtitle">
              {firstDay.toLocaleString('fr-FR', { month: 'long', year: 'numeric' })}
            </div>
          </div>
          <button className="calendar-close" onClick={onClose} aria-label="Fermer">
            ✕
          </button>
        </div>

        <div className="calendar-legend">
          <span className="legend-dot present"></span> Présent
          <span className="legend-dot absent"></span> Absent
          <span className="legend-dot none"></span> Non renseigné
        </div>

        <div className="calendar-grid">
          {daysOfWeek.map((d) => (
            <div key={d} className="calendar-day-name">
              {d}
            </div>
          ))}
          {days.map((day, idx) => (
            <div
              key={`${day.label}-${idx}`}
              className={`calendar-cell ${day.type} ${day.isToday ? 'today' : ''}`}
            >
              {day.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PresenceCalendar;

