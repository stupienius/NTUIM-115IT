const express = require("express");
const router = express.Router();

// storage data locally
const threads = [
  {
    id: 1,
    title: "Why is midterm coming?",
    content: "My first midterm exam at NTU is coming. I'm so nervous!",
    time: "2 hours ago",
    likes: 128,
    comments: [
      { user: "alice", text: "haha" },
      { user: "bob", text: "too easy for you" },
    ],
  },
  {
    id: 2,
    title: "Learning JavaScript",
    content: "Today I learned about async and await!",
    time: "5 hours ago",
    likes: 42,
    comments: [
      { user: "alice", text: "Good job!" },
      { user: "bob", text: "Keep learning!" },
    ],
  },
  {
    id: 3,
    title: "Hello World",
    content: "Just joined Threads!",
    time: "1 day ago",
    likes: 76,
    comments: [{ user: "stupienius", text: "Welcome!" }],
  },
];
let nextId = 4;


// search post by id
const findPost = (id) => threads.find((post) => post.id === Number(id));

// returns an error message string, or null if the input is valid
const validatePost = (title, content) => {
  if (typeof title !== "string" || title.trim() === "") return "title is required";
  if (typeof content !== "string") return "content must be a string";
  return null;
};


// get all posts
router.get("/", (req, res) => {
  res.json(threads); // 200 OK by default
});

// get post by id
router.get("/:id", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "post not found" });
  res.json(post);
});

// create a new post
router.post("/", (req, res) => {
  const { title, content = "" } = req.body ?? {};

  const error = validatePost(title, content);
  if (error) return res.status(400).json({ error }); // 400 Bad Request

  const newPost = {
    id: nextId++,
    title: title.trim(),
    content,
    time: "just now",
    likes: 0,
    comments: [],
  };

  threads.push(newPost);
  res.status(201).json(newPost); // 201 Created
});

// replace a post's title and content
router.put("/:id", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "post not found" });

  const { title, content = "" } = req.body ?? {};

  const error = validatePost(title, content);
  if (error) return res.status(400).json({ error });

  //id/likes/comments are kept
  post.title = title.trim();
  post.content = content;

  res.json(post);
});

// partially update a post
router.patch("/:id", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "post not found" });

  const { title, content } = req.body ?? {};

  if (title !== undefined && (typeof title !== "string" || title.trim() === ""))
    return res.status(400).json({ error: "title must be a non-empty string" });
  if (content !== undefined && typeof content !== "string")
    return res.status(400).json({ error: "content must be a string" });

  if (title !== undefined) post.title = title.trim();
  if (content !== undefined) post.content = content;

  res.json(post);
});

// like a post
router.post("/:id/like", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "post not found" });

  post.likes++;
  res.json(post);
});

// delete a post
router.delete("/:id", (req, res) => {
  const index = threads.findIndex((post) => post.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "post not found" });

  threads.splice(index, 1);
  res.sendStatus(204); // 204 No Content
});

module.exports = router;
