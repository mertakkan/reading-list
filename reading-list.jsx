import { useState, useEffect, useRef } from "react";
import { Plus, Check, Trash2, BookOpen, Pencil } from "lucide-react";

// Smooth animated number counter (ease-out cubic)
function useAnimatedNumber(target, duration = 700) {
  const [display, setDisplay] = useState(target);
  const displayRef = useRef(target);

  useEffect(() => {
    let rafId;
    const startVal = displayRef.current;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(startVal + (target - startVal) * eased);
      displayRef.current = current;
      setDisplay(current);
      if (t < 1) rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return display;
}

const formatNum = (n) => n.toLocaleString("en-US");

export default function ReadingList() {
  const [books, setBooks] = useState([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pages, setPages] = useState("");
  const [filter, setFilter] = useState("all");
  const [yearGoal, setYearGoal] = useState(5000);
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState("");
  const [editingPagesId, setEditingPagesId] = useState(null);
  const [pagesDraft, setPagesDraft] = useState("");
  const [loaded, setLoaded] = useState(false);

  // Load
  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get("reading-list-books");
        if (r && r.value) {
          const parsed = JSON.parse(r.value).map((b) => ({
            pages: 0,
            finishedAt: b.read ? b.addedAt || null : null,
            ...b,
          }));
          setBooks(parsed);
        }
      } catch {}
      try {
        const g = await window.storage.get("reading-list-goal");
        if (g && g.value) setYearGoal(parseInt(g.value, 10) || 5000);
      } catch {}
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    window.storage
      .set("reading-list-books", JSON.stringify(books))
      .catch((e) => console.error("Save failed:", e));
  }, [books, loaded]);

  useEffect(() => {
    if (!loaded) return;
    window.storage
      .set("reading-list-goal", String(yearGoal))
      .catch((e) => console.error("Save failed:", e));
  }, [yearGoal, loaded]);

  const addBook = () => {
    const t = title.trim();
    if (!t) return;
    const p = parseInt(pages, 10);
    setBooks([
      {
        id: Date.now(),
        title: t,
        author: author.trim(),
        pages: isNaN(p) || p < 0 ? 0 : p,
        read: false,
        finishedAt: null,
        addedAt: new Date().toISOString(),
      },
      ...books,
    ]);
    setTitle("");
    setAuthor("");
    setPages("");
  };

  const toggleRead = (id) => {
    setBooks(
      books.map((b) =>
        b.id === id
          ? {
              ...b,
              read: !b.read,
              finishedAt: !b.read ? new Date().toISOString() : null,
            }
          : b
      )
    );
  };

  const deleteBook = (id) => setBooks(books.filter((b) => b.id !== id));

  const startEditPages = (book) => {
    setEditingPagesId(book.id);
    setPagesDraft(book.pages ? String(book.pages) : "");
  };

  const commitEditPages = () => {
    const p = parseInt(pagesDraft, 10);
    setBooks(
      books.map((b) =>
        b.id === editingPagesId
          ? { ...b, pages: isNaN(p) || p < 0 ? 0 : p }
          : b
      )
    );
    setEditingPagesId(null);
    setPagesDraft("");
  };

  const commitGoal = () => {
    const g = parseInt(goalDraft, 10);
    if (!isNaN(g) && g > 0) setYearGoal(g);
    setEditingGoal(false);
    setGoalDraft("");
  };

  // Stats
  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  const pagesThisMonth = books.reduce((sum, b) => {
    if (!b.read || !b.finishedAt) return sum;
    const d = new Date(b.finishedAt);
    return d.getMonth() === thisMonth && d.getFullYear() === thisYear
      ? sum + (b.pages || 0)
      : sum;
  }, 0);

  const pagesThisYear = books.reduce((sum, b) => {
    if (!b.read || !b.finishedAt) return sum;
    return new Date(b.finishedAt).getFullYear() === thisYear
      ? sum + (b.pages || 0)
      : sum;
  }, 0);

  const animMonth = useAnimatedNumber(pagesThisMonth);
  const animYear = useAnimatedNumber(pagesThisYear);
  const goalProgress = Math.min(pagesThisYear / yearGoal, 1);
  const animProgress =
    useAnimatedNumber(Math.round(goalProgress * 1000)) / 1000;

  const filtered = books.filter((b) => {
    if (filter === "unread") return !b.read;
    if (filter === "read") return b.read;
    return true;
  });

  const totalCount = books.length;
  const readCount = books.filter((b) => b.read).length;
  const monthName = now.toLocaleString("en-US", { month: "long" });

  return (
    <div
      className="min-h-screen w-full"
      style={{
        background:
          "radial-gradient(ellipse 80% 60% at 30% 0%, #f7efe2 0%, #ede2ce 50%, #e0d2b8 100%)",
        fontFamily: "Georgia, 'Times New Roman', serif",
        position: "relative",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Lora:ital,wght@0,400;0,500;0,600;1,400&display=swap');
        .display-font { font-family: 'Cormorant Garamond', Georgia, serif; letter-spacing: -0.01em; }
        .body-font { font-family: 'Lora', Georgia, serif; }
        .smallcaps {
          font-family: 'Lora', Georgia, serif;
          font-variant: small-caps;
          letter-spacing: 0.12em;
          text-transform: lowercase;
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .book-row { animation: slideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1); }
        .stats-card { animation: fadeIn 0.5s ease-out; }
        .smooth { transition: all 350ms cubic-bezier(0.16, 1, 0.3, 1); }
        .progress-bar-fill { transition: width 800ms cubic-bezier(0.16, 1, 0.3, 1); }
        .paper-texture {
          background-image: radial-gradient(circle at 1px 1px, rgba(92, 58, 30, 0.04) 1px, transparent 0);
          background-size: 24px 24px;
        }
        input::placeholder { color: #b09880; font-style: italic; }
        input { transition: border-color 300ms ease; }
        input:focus { border-bottom-color: #5c3a1e !important; }
        .row-divider {
          border-bottom: 1px solid transparent;
          background-image: linear-gradient(to right, transparent, #d4c4a8 20%, #d4c4a8 80%, transparent);
          background-size: 100% 1px;
          background-position: bottom;
          background-repeat: no-repeat;
        }
      `}</style>

      <div className="paper-texture absolute inset-0 pointer-events-none" />

      <div className="relative max-w-2xl mx-auto px-6 py-14">
        {/* Header */}
        <header className="mb-12 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <BookOpen size={26} style={{ color: "#5c3a1e" }} strokeWidth={1.5} />
            <h1 className="display-font text-5xl font-semibold" style={{ color: "#3d2817" }}>
              Reading List
            </h1>
          </div>

          <div className="flex items-center justify-center gap-3 mb-3 opacity-60">
            <svg width="60" height="8" viewBox="0 0 60 8">
              <line x1="0" y1="4" x2="60" y2="4" stroke="#a08660" strokeWidth="0.5" />
            </svg>
            <svg width="10" height="10" viewBox="0 0 10 10">
              <path d="M5 0 L6.5 3.5 L10 5 L6.5 6.5 L5 10 L3.5 6.5 L0 5 L3.5 3.5 Z" fill="#a08660" />
            </svg>
            <svg width="60" height="8" viewBox="0 0 60 8">
              <line x1="0" y1="4" x2="60" y2="4" stroke="#a08660" strokeWidth="0.5" />
            </svg>
          </div>

          <p className="body-font italic text-base" style={{ color: "#7a5a3a" }}>
            {totalCount === 0
              ? "Your library awaits its first volume"
              : `${readCount} of ${totalCount} ${totalCount === 1 ? "book" : "books"} read`}
          </p>
        </header>

        {/* Stats */}
        {readCount > 0 && (
          <div
            className="stats-card rounded-lg mb-8 p-6"
            style={{
              background: "rgba(255, 252, 245, 0.55)",
              border: "1px solid #d4c4a8",
              boxShadow: "0 1px 0 rgba(255,255,255,0.6) inset",
            }}
          >
            <div className="flex items-baseline justify-between gap-6 mb-5">
              <div className="flex-1">
                <div className="smallcaps text-xs mb-1" style={{ color: "#9a7a5a" }}>
                  {monthName}
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="display-font text-4xl font-semibold tabular-nums" style={{ color: "#3d2817" }}>
                    {formatNum(animMonth)}
                  </span>
                  <span className="body-font italic text-sm" style={{ color: "#7a5a3a" }}>
                    pages
                  </span>
                </div>
              </div>

              <div className="self-stretch w-px" style={{ background: "#d4c4a8" }} />

              <div className="flex-1 text-right">
                <div className="smallcaps text-xs mb-1" style={{ color: "#9a7a5a" }}>
                  {thisYear}
                </div>
                <div className="flex items-baseline justify-end gap-1.5">
                  <span className="display-font text-4xl font-semibold tabular-nums" style={{ color: "#3d2817" }}>
                    {formatNum(animYear)}
                  </span>
                  <span className="body-font italic text-sm" style={{ color: "#7a5a3a" }}>
                    of{" "}
                    {editingGoal ? (
                      <input
                        type="number"
                        autoFocus
                        value={goalDraft}
                        onChange={(e) => setGoalDraft(e.target.value)}
                        onBlur={commitGoal}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitGoal();
                          if (e.key === "Escape") {
                            setEditingGoal(false);
                            setGoalDraft("");
                          }
                        }}
                        className="body-font italic w-20 bg-transparent outline-none text-center"
                        style={{ color: "#5c3a1e", borderBottom: "1px solid #5c3a1e" }}
                      />
                    ) : (
                      <button
                        onClick={() => {
                          setEditingGoal(true);
                          setGoalDraft(String(yearGoal));
                        }}
                        className="body-font italic underline decoration-dotted underline-offset-2 hover:opacity-70 smooth"
                        style={{ color: "#5c3a1e" }}
                        title="Click to change yearly goal"
                      >
                        {formatNum(yearGoal)}
                      </button>
                    )}
                  </span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(92, 58, 30, 0.12)" }}>
                <div
                  className="h-full progress-bar-fill rounded-full"
                  style={{
                    width: `${animProgress * 100}%`,
                    background: "linear-gradient(90deg, #8b5a2b 0%, #5c3a1e 100%)",
                  }}
                />
              </div>
              <div className="body-font italic text-xs mt-2 text-right tabular-nums" style={{ color: "#9a7a5a" }}>
                {Math.round(goalProgress * 100)}% of goal
              </div>
            </div>
          </div>
        )}

        {/* Add form */}
        <div
          className="rounded-lg p-5 mb-8"
          style={{
            background: "rgba(255, 252, 245, 0.55)",
            border: "1px solid #d4c4a8",
          }}
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addBook()}
            placeholder="Book title"
            className="body-font w-full px-2 py-2 mb-3 bg-transparent outline-none text-lg"
            style={{ color: "#3d2817", borderBottom: "1px solid #c9b890" }}
          />
          <div className="flex gap-3 mb-3">
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addBook()}
              placeholder="Author"
              className="body-font flex-1 px-2 py-2 bg-transparent outline-none text-sm italic"
              style={{ color: "#5c3a1e", borderBottom: "1px solid #c9b890" }}
            />
            <input
              type="number"
              value={pages}
              onChange={(e) => setPages(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addBook()}
              placeholder="Pages"
              min="0"
              className="body-font w-24 px-2 py-2 bg-transparent outline-none text-sm italic text-center"
              style={{ color: "#5c3a1e", borderBottom: "1px solid #c9b890" }}
            />
          </div>
          <button
            onClick={addBook}
            disabled={!title.trim()}
            className="body-font flex items-center gap-1.5 px-5 py-2 rounded-md text-sm font-medium smooth disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 ml-auto"
            style={{ background: "#5c3a1e", color: "#f5ede0" }}
          >
            <Plus size={15} strokeWidth={2} />
            Add to list
          </button>
        </div>

        {/* Filters */}
        {totalCount > 0 && (
          <div className="flex justify-center gap-2 mb-6">
            {[
              { key: "all", label: "All" },
              { key: "unread", label: "To Read" },
              { key: "read", label: "Finished" },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className="smallcaps px-4 py-1.5 text-xs rounded-full smooth"
                style={{
                  background: filter === f.key ? "#5c3a1e" : "transparent",
                  color: filter === f.key ? "#f5ede0" : "#7a5a3a",
                  border: `1px solid ${filter === f.key ? "#5c3a1e" : "#d4c4a8"}`,
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        {/* Book list */}
        <ul>
          {filtered.length === 0 && totalCount > 0 && (
            <li className="body-font italic text-center py-10 text-sm" style={{ color: "#9a7a5a" }}>
              {filter === "read" ? "No finished books yet — keep going." : "Nothing left to read here."}
            </li>
          )}

          {filtered.map((book) => (
            <li
              key={book.id}
              className="book-row group relative flex items-start gap-3 py-4 pl-4 pr-2 row-divider smooth"
              style={{
                borderLeft: book.read ? "2px solid #8b5a2b" : "2px solid transparent",
              }}
            >
              <button
                onClick={() => toggleRead(book.id)}
                className="flex-shrink-0 mt-1 w-6 h-6 rounded-full flex items-center justify-center smooth hover:scale-110"
                style={{
                  background: book.read ? "#5c3a1e" : "transparent",
                  border: `1.5px solid ${book.read ? "#5c3a1e" : "#a08660"}`,
                }}
                aria-label={book.read ? "Mark as unread" : "Mark as read"}
              >
                {book.read && <Check size={14} style={{ color: "#f5ede0" }} strokeWidth={2.5} />}
              </button>

              <div className="flex-1 min-w-0">
                <div
                  className="display-font text-xl leading-snug smooth"
                  style={{
                    color: book.read ? "#9a7a5a" : "#3d2817",
                    textDecoration: book.read ? "line-through" : "none",
                    textDecorationThickness: "1px",
                    textDecorationColor: "#9a7a5a",
                  }}
                >
                  {book.title}
                </div>

                <div
                  className="body-font italic text-sm mt-0.5 flex items-center gap-1.5 flex-wrap"
                  style={{ color: book.read ? "#b09880" : "#7a5a3a" }}
                >
                  {book.author && (
                    <span style={{ textDecoration: book.read ? "line-through" : "none" }}>
                      by {book.author}
                    </span>
                  )}
                  {book.author && (book.pages > 0 || editingPagesId === book.id) && (
                    <span style={{ color: "#c9b890" }}>·</span>
                  )}

                  {editingPagesId === book.id ? (
                    <input
                      type="number"
                      autoFocus
                      value={pagesDraft}
                      onChange={(e) => setPagesDraft(e.target.value)}
                      onBlur={commitEditPages}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitEditPages();
                        if (e.key === "Escape") {
                          setEditingPagesId(null);
                          setPagesDraft("");
                        }
                      }}
                      placeholder="Pages"
                      min="0"
                      className="body-font italic w-16 bg-transparent outline-none"
                      style={{ color: "#5c3a1e", borderBottom: "1px solid #5c3a1e" }}
                    />
                  ) : book.pages > 0 ? (
                    <button
                      onClick={() => startEditPages(book)}
                      className="body-font italic hover:opacity-70 smooth tabular-nums"
                      style={{
                        color: book.read ? "#b09880" : "#7a5a3a",
                        textDecoration: book.read ? "line-through" : "none",
                      }}
                      title="Click to edit"
                    >
                      {formatNum(book.pages)} pp
                    </button>
                  ) : (
                    <button
                      onClick={() => startEditPages(book)}
                      className="body-font italic opacity-0 group-hover:opacity-100 smooth flex items-center gap-1"
                      style={{ color: "#9a7a5a" }}
                    >
                      <Pencil size={10} /> add pages
                    </button>
                  )}
                </div>
              </div>

              <button
                onClick={() => deleteBook(book.id)}
                className="flex-shrink-0 mt-1 p-1.5 rounded opacity-0 group-hover:opacity-100 smooth hover:bg-black/5"
                aria-label="Delete book"
              >
                <Trash2 size={14} style={{ color: "#9a7a5a" }} />
              </button>
            </li>
          ))}
        </ul>

        {totalCount === 0 && (
          <div className="text-center py-12 body-font italic text-sm" style={{ color: "#9a7a5a" }}>
            Add your first book above to begin.
          </div>
        )}

        {totalCount > 0 && (
          <p className="body-font italic text-center text-xs mt-12" style={{ color: "#a08660" }}>
            Your list is saved automatically.
          </p>
        )}
      </div>
    </div>
  );
}
