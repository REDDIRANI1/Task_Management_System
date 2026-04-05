"use client";

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
}

export default function SearchFilterBar({ search, onSearchChange, status, onStatusChange }: Props) {
  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
      <input
        type="text"
        placeholder="Search by title..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        style={{ flex: 1, minWidth: 200, padding: 10, borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
      />
      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        style={{ padding: 10, borderRadius: 6, border: "1px solid #ccc", fontSize: 14 }}
      >
        <option value="">All Status</option>
        <option value="PENDING">Pending</option>
        <option value="COMPLETED">Completed</option>
      </select>
    </div>
  );
}
