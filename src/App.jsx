import React, { useEffect, useState } from "react";

// Adjust this if your backend runs on a different URL.
const API_BASE_URL = "http://localhost:5050/notes";

function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch all notes from the backend API
  const fetchNotes = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(API_BASE_URL);
      if (!response.ok) {
        throw new Error("Failed to fetch notes");
      }
      const data = await response.json();
      setNotes(data);
    } catch (err) {
      console.error(err);
      setError("Could not load notes. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  // Handle creating a new note
  const handleCreateNote = async (event) => {
    event.preventDefault();

    if (!title.trim() || !content.trim()) {
      setError("Title and content are required.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_BASE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, content }),
      });

      if (!response.ok) {
        throw new Error("Failed to create note");
      }

      const newNote = await response.json();

      // Add the new note at the top of the list
      setNotes((prev) => [newNote, ...prev]);
      setTitle("");
      setContent("");
    } catch (err) {
      console.error(err);
      setError("Could not create note. Check if the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  // Handle deleting a note
  const handleDeleteNote = async (id) => {
    const confirmDelete = window.confirm("Delete this note?");
    if (!confirmDelete) return;

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete note");
      }

      // Remove the note from local state
      setNotes((prev) => prev.filter((note) => note._id !== id));
    } catch (err) {
      console.error(err);
      setError("Could not delete note. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Simple MERN Notes</h1>
        <p className="subtitle">
          Minimal CRUD demo: create, list, and delete notes.
        </p>
      </header>

      <main className="app-main">
        <section className="card">
          <h2>Create a new note</h2>
          <form className="note-form" onSubmit={handleCreateNote}>
            <div className="form-group">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Interview Talking Points"
              />
            </div>

            <div className="form-group">
              <label htmlFor="content">Content</label>
              <textarea
                id="content"
                rows="4"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your note here..."
              />
            </div>

            <button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Note"}
            </button>
          </form>

          {error && <p className="error">{error}</p>}
        </section>

        <section className="card">
          <div className="list-header">
            <h2>All notes</h2>
            <button type="button" onClick={fetchNotes} disabled={loading}>
              Refresh
            </button>
          </div>

          {loading && notes.length === 0 && (
            <p className="info-text">Loading notes...</p>
          )}

          {!loading && notes.length === 0 && (
            <p className="info-text">
              No notes yet. Create your first note above.
            </p>
          )}

          <ul className="notes-list">
            {notes.map((note) => (
              <li key={note._id} className="note-item">
                <div className="note-main">
                  <h3>{note.title}</h3>
                  <p>{note.content}</p>
                  <small className="note-date">
                    Created:{" "}
                    {note.createdAt
                      ? new Date(note.createdAt).toLocaleString()
                      : "Unknown"}
                  </small>
                </div>
                <button
                  className="delete-button"
                  type="button"
                  onClick={() => handleDeleteNote(note._id)}
                  disabled={loading}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

export default App;

