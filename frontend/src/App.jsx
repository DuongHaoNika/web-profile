import { useState, useEffect } from "react";
import {
  BrowserRouter, Routes, Route, Link, NavLink,
  Outlet, useParams, useOutletContext, useNavigate 
} from "react-router-dom";

function Layout() {
  return (
    <>
      <nav className="navbar">
        <Link to="/" className="navlink">Home</Link>
        <Link to="/about" className="navlink">About</Link>
        <Link to="/blog" className="navlink">Blog</Link>
        <Link to="/login" className="navlink">Login</Link>
      </nav>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}

function Home() {
  return (
    <>
      <h1>Welcome to haodq's website</h1>
      <img src="image.jpg" alt="Hao" width="100%" />
    </>
  );
}

function About() {
  const [auth, setAuth] = useState("***");

  function handleClick() {
    try {
      const raw = localStorage.getItem("auth");
      if (!raw) return setAuth("(chưa đăng nhập)");
      const parsed = JSON.parse(raw);
      setAuth(parsed.user ?? "(no user)");
    } catch {
      setAuth("(dữ liệu không hợp lệ)");
    }
  }

  return (
    <>
      <h1>About me</h1>
      <p>My name is Duong Quang Hao. I am a student at PTIT.</p>
      <p>I am interested in web development and cybersecurity.</p>
      <p>User: {auth}</p>
      <button onClick={handleClick} type="button">Show</button>
      <img src="hao.png" alt="Hao" width="100%" />
    </>
  );
}

function BlogLayout() {
  const [blogs, setBlogs] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("http://localhost:8080/blogs");
        if (!res.ok) throw new Error(`Fetch /blogs failed: ${res.status}`);
        const data = await res.json();
        if (alive) setBlogs(data ?? []);
      } catch (e) {
        if (alive) setError(e.message || "Unknown error");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  return (
    <>
      <h1>Blogs list</h1>
      <form onSubmit={(e) => e.preventDefault()}>
        <input
          className="card"
          name="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          type="text"
          placeholder="Search blogs..."
        />
      </form>
      <Outlet context={{ q, blogs, loading, error }} />
    </>
  );
}

function BlogIndex() {
  const { q, blogs, loading, error } = useOutletContext();

  if (loading) return <p>Loading blogs...</p>;
  if (error)   return <p style={{color: "crimson"}}>Error: {error}</p>;

  const filtered = q
    ? blogs.filter(b => (b.title || "").toLowerCase().includes(q.toLowerCase()))
    : blogs;

  if (!filtered.length) return <p>No blogs found.</p>;

  return (
    <>
      {filtered.map((blog) => (
        <div className="card" key={blog.id}>
          <NavLink className="blog-title" to={`/blog/${blog.id}`}>
            {blog.title}
          </NavLink>
        </div>
      ))}
    </>
  );
}

function BlogContent() {
  const { loading, error } = useOutletContext();
  const { postId } = useParams();

  if (loading) return <p>Loading post...</p>;
  if (error)   return <p style={{color: "crimson"}}>Error: {error}</p>;

  const [blog, setBlog] = useState(null);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch(`http://localhost:8080/blog/${postId}`);
        if(!res.ok) throw new Error(`Fetch /blog/${postId} failed: ${res.status}`);
        const data = await res.json();
        if (alive) setBlog(data);
      }
      catch(e) {
        if (alive) setBlog(null);
      }
      finally {
        if (alive) {}
      }
    })();
    return () => { alive = false };
  }, [postId]);
  if (!blog) return <p>Post not found.</p>;

  return (
    <>
      <h2>{blog.title}</h2>
      <p>{blog.content}</p>
    </>
  );
}

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]     = useState("");
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (username === "admin" && password === "admin") {
      localStorage.setItem(
        "auth",
        JSON.stringify({ user: "admin", loggedInAt: Date.now() })
      );
      navigate("/");
    } else {
      setError("Sai username hoặc password.");
    }
  }

  return (
    <>
      <h2>Login Page</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Username: </label>
          <input
            type="text"
            name="username"
            value={username}
            autoComplete="username"
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Password: </label>
          <input
            type="password"
            name="password"
            value={password}
            autoComplete="current-password"
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error && <p style={{ color: "crimson" }}>{error}</p>}
        <button type="submit">Login</button>
      </form>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/blog" element={<BlogLayout />}>
            <Route index element={<BlogIndex />} />
            <Route path=":postId" element={<BlogContent />} />
          </Route>
          <Route path="/login" element={<Login />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
