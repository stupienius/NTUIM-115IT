import { useEffect, useState } from "react";
import * as api from "./api";

function PostForm({ initial = { title: "", content: "" }, submitText, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initial.title);
  const [content, setContent] = useState(initial.content);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await onSubmit(title, content);
    if (ok && !onCancel) {
      setTitle("");
      setContent("");
    }
  };

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <input
        placeholder="標題"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        placeholder="想說些什麼？"
        rows={3}
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <div className="actions">
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            取消
          </button>
        )}
        <button type="submit">{submitText}</button>
      </div>
    </form>
  );
}

function Post({ post, onChange, onDelete, onError }) {
  const [editing, setEditing] = useState(false);

  const run = async (fn) => {
    try {
      await fn();
      return true;
    } catch (err) {
      onError(err.message);
      return false;
    }
  };

  if (editing) {
    return (
      <article className="post">
        <PostForm
          initial={post}
          submitText="儲存"
          onCancel={() => setEditing(false)}
          onSubmit={(title, content) =>
            run(async () => {
              onChange(await api.updatePost(post.id, title, content));
              setEditing(false);
            })
          }
        />
      </article>
    );
  }

  return (
    <article className="post">
      <header>
        <h2>{post.title}</h2>
        <span className="time">{post.time}</span>
      </header>
      {post.content && <p>{post.content}</p>}
      {post.comments.length > 0 && (
        <ul className="comments">
          {post.comments.map((c, i) => (
            <li key={i}>
              <b>{c.user}</b> {c.text}
            </li>
          ))}
        </ul>
      )}
      <footer className="actions">
        <button onClick={() => run(async () => onChange(await api.likePost(post.id)))}>
          ♥ {post.likes}
        </button>
        <button className="secondary" onClick={() => setEditing(true)}>
          編輯
        </button>
        <button
          className="danger"
          onClick={() =>
            confirm(`確定刪除「${post.title}」？`) &&
            run(async () => {
              await api.deletePost(post.id);
              onDelete(post.id);
            })
          }
        >
          刪除
        </button>
      </footer>
    </article>
  );
}

export default function App() {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setPosts(await api.getPosts());
      setError("");
    } catch (err) {
      setError(`無法連到後端：${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (title, content) => {
    try {
      const post = await api.createPost(title, content);
      setPosts((prev) => [...prev, post]);
      setError("");
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const replacePost = (updated) =>
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));

  return (
    <main>
      <header className="top">
        <h1>Threads</h1>
        <button className="secondary" onClick={load}>
          重新整理
        </button>
      </header>

      <PostForm submitText="發文" onSubmit={handleCreate} />

      {error && (
        <div className="error" onClick={() => setError("")}>
          {error}
        </div>
      )}

      {loading ? (
        <p className="muted">載入中…</p>
      ) : posts.length === 0 ? (
        <p className="muted">還沒有貼文</p>
      ) : (
        [...posts].reverse().map((post) => (
          <Post
            key={post.id}
            post={post}
            onChange={replacePost}
            onDelete={(id) => setPosts((prev) => prev.filter((p) => p.id !== id))}
            onError={setError}
          />
        ))
      )}
    </main>
  );
}
