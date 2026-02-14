// web/src/components/History/HistoryList.jsx
import React, { useEffect, useState, useImperativeHandle, forwardRef } from "react";
import api from "../../lib/api";

/**
 * HistoryList
 * Props:
 *  - onLoad(item)
 *  - limit (optional)
 *
 * Exposes load() via ref.
 */
const HistoryList = forwardRef(function HistoryList({ onLoad, limit = 100 }, ref) {
  const [items, setItems] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [q, setQ] = useState("");

  async function fetchList() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/snippets", { params: { limit } });
      const data = res.data || res;
      const list = data.snippets || [];
      setItems(list);
      setFiltered(filterList(list, q));
    } catch (err) {
      console.error("Failed to load snippets:", err);
      setError(err?.response?.data || String(err));
    } finally {
      setLoading(false);
    }
  }

  function filterList(list, query) {
    if (!query || query.trim() === "") return list;
    const qq = query.toLowerCase();
    return list.filter(it =>
      (it.structured?.summary || it.explanation_en || it.explanation_translated || it.code || "")
        .toString()
        .toLowerCase()
        .includes(qq)
    );
  }

  // Expose load()
  useImperativeHandle(ref, () => ({ load: fetchList }), []);

  useEffect(() => {
    fetchList();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    setFiltered(filterList(items, q));
  }, [q, items]);

  async function handleDelete(id, e) {
    // stop click from bubbling (prevents accidental card click)
    if (e && e.stopPropagation) e.stopPropagation();

    if (!confirm("Delete this snippet?")) return;
    try {
      await api.delete(`/snippets/${id}`);
      // reload (this will renumber because we display index-based numbers)
      await fetchList();
    } catch (err) {
      console.error("Failed to delete snippet:", err);
      alert("Delete failed: " + (err?.response?.data?.details || String(err)));
    }
  }

  if (loading) return <div style={{ padding: 8 }}>Loading history…</div>;
  if (error) return <div style={{ padding: 8, color: "#ffb4b4" }}>Error loading history: {JSON.stringify(error)}</div>;
  if (!items || items.length === 0) {
    return <div style={{ padding: 8, color: "var(--muted, #9aa4b2)" }}>No saved snippets yet</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 6 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input
          placeholder="Search history..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{
            flex: 1,
            padding: "8px 10px",
            borderRadius: 8,
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.04)",
            color: "inherit"
          }}
        />
        <button onClick={() => { setQ(""); setFiltered(items); }} className="ghost-btn">Clear</button>
      </div>

      {filtered.map((it, idx) => (
        <div
          key={it.id}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            padding: 10,
            borderRadius: 10,
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.03)",
            cursor: "pointer"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 13, fontWeight: 700 }} onClick={() => onLoad && onLoad(it)}>
              #{idx + 1} — {it.nat_lang?.toUpperCase() || "EN"}
            </div>

            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <div style={{ fontSize: 12, color: "var(--muted, #9aa4b2)" }}>
                {it.created_at ? new Date(it.created_at).toLocaleString() : ""}
              </div>
              <button
                onClick={(e) => handleDelete(it.id, e)}
                title="Delete"
                style={{
                  padding: "6px 8px",
                  borderRadius: 8,
                  border: "none",
                  cursor: "pointer",
                  background: "transparent",
                  color: "var(--muted)"
                }}
              >
                Delete
              </button>
            </div>
          </div>

          <div
            style={{
              fontSize: 13,
              color: "var(--muted, #cbd5e1)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}
            onClick={() => onLoad && onLoad(it)}
          >
            {it.structured?.summary || it.explanation_en || it.explanation_translated || (it.code && it.code.split("\n")[0])}
          </div>
        </div>
      ))}
    </div>
  );
});

export default HistoryList;
