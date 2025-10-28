import express from 'express';
import morgan from 'morgan';
import cors from "cors";
import 'dotenv/config.js';

const PORT = process.env.PORT || 8080;
const app = express();

app.use(morgan('dev'));
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false,
}));
app.use(express.json());
const blogs = [
  {
    id: 1,
    title: "How to play CTF?",
    content: "Web, Pwn, Rev, Crypto, Forensic",
  },
  { id: 2, title: "How to learn React", content: "PTIT" },
  { id: 3, title: "Viettel Cyber Security", content: "Pentest" },
  { id: 4, title: "Vinfast", content: "Pentest" },
];

app.get('/', (req, res) => {
    res.send("Hello World!");
})

app.get("/blogs", (req, res) => {
    res.json(blogs);
})

app.get("/blog/:id", (req, res) => {
    const blogId = parseInt(req.params.id);
    const blog = blogs.find(b => b.id == blogId);
    if (blog) {
        res.json(blog);
    }
    else {
        res.status(404).send("Blog not found");
    }
})

const server = app.listen(PORT, () => {
    console.log("Server is listening on port " + PORT);
})