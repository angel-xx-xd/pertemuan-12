const express = require("express");
const { engine } = require("express-handlebars");
const Database = require("better-sqlite3");

// connect database
const db = new Database("./dbtodo.db");

// create table
db.exec(`
  CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    completed INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

const app = express();

// handlebars
app.engine("hbs", engine({
  extname: ".hbs",
  defaultLayout: "main",
  layoutsDir: "./views/layouts"
}));
app.set("view engine", "hbs");
app.set("views", "./views");

// middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// routes
app.get("/", (req, res) => {
  const stmt = db.prepare("SELECT * FROM todos");
  const todos = stmt.all();

  res.render("index", { todos });
});

app.get("/add", (req, res) => {
  res.render("add");
});

app.get("/edit/:id", (req, res) => {
  const { id } = req.params;
  const stmt = db.prepare("SELECT * FROM todos WHERE id = ?");
  const todo = stmt.get(id);

  res.render("edit", { todo });
});

app.post("/todos/create", (req, res) => {
  const { title, description } = req.body;

  const stmt = db.prepare(`
    INSERT INTO todos (title, description)
    VALUES (?, ?)
  `);
  stmt.run(title, description);

  res.redirect("/");
});

app.post("/todos/:id/delete", (req, res) => {
  const { id } = req.params;
  const stmt = db.prepare("DELETE FROM todos WHERE id = ?");
  stmt.run(id);

  res.redirect("/");
});

// server
app.listen(3030, () => {
  console.log("Server started at http://localhost:3030");
});
