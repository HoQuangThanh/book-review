// server.js
const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const bcrypt = require('bcrypt');
const cors = require('cors');
const { books } = require('./books-data');
const { generateToken, verifyTokenMiddleware } = require('./auth');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// session config (also issue JWT at login)
app.use(session({
  secret: 'session_secret_change_me',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // true only with https
}));

// In-memory users store: { username: { passwordHash, createdAt } }
const users = {};

// Utility: find books by author/title (partial, case-insensitive)
function findBooksByAuthor(authorQuery) {
  const q = authorQuery.toLowerCase();
  return Object.values(books).filter(b => b.author.toLowerCase().includes(q));
}
function findBooksByTitle(titleQuery) {
  const q = titleQuery.toLowerCase();
  return Object.values(books).filter(b => b.title.toLowerCase().includes(q));
}

/* ------------------------
   Public / General Users
   ------------------------ */

// Task 1: Get the book list available in the shop.
app.get('/books', async (req, res) => {
  // Use async handler for concurrency; data is in-memory
  try {
    const all = Object.values(books).map(b => ({
      isbn: b.isbn, title: b.title, author: b.author
    }));
    res.json(all);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Task 2: Get the books based on ISBN.
app.get('/books/isbn/:isbn', async (req, res) => {
  const { isbn } = req.params;
  const book = books[isbn];
  if (!book) return res.status(404).json({ message: 'Book not found' });
  res.json(book);
});

// Task 3: Get all books by Author.
app.get('/books/author/:author', async (req, res) => {
  const author = req.params.author;
  const results = findBooksByAuthor(author);
  res.json(results);
});

// Task 4: Get all books based on Title.
app.get('/books/title/:title', async (req, res) => {
  const title = req.params.title;
  const results = findBooksByTitle(title);
  res.json(results);
});

// Task 5: Get book Review.
app.get('/books/:isbn/reviews', async (req, res) => {
  const { isbn } = req.params;
  const book = books[isbn];
  if (!book) return res.status(404).json({ message: 'Book not found' });
  res.json(book.reviews || {});
});

/* ------------------------
   User Registration & Login
   ------------------------ */

// Task 6: Register New user
app.post('/register', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ message: 'Username and password required' });
  if (users[username]) return res.status(400).json({ message: 'User already exists' });
  const saltRounds = 10;
  const hash = await bcrypt.hash(password, saltRounds);
  users[username] = { passwordHash: hash, createdAt: new Date().toISOString() };
  res.status(201).json({ message: 'User registered' });
});

// Task 7: Login as a Registered user
app.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ message: 'Username and password required' });
  const u = users[username];
  if (!u) return res.status(401).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, u.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  // create session
  req.session.username = username;

  // issue JWT
  const token = generateToken({ username });

  res.json({ message: 'Login successful', token });
});

/* ------------------------
   Registered Users: Reviews
   ------------------------ */

// Task 8: Add/Modify a book review. - logged-in users only
app.post('/books/:isbn/review', verifyTokenMiddleware, async (req, res) => {
  const username = req.user.username;
  const { isbn } = req.params;
  const { rating, comment } = req.body || {};
  if (!rating && rating !== 0) return res.status(400).json({ message: 'rating required' });

  const book = books[isbn];
  if (!book) return res.status(404).json({ message: 'Book not found' });

  // Add or update user's review
  book.reviews[username] = { rating, comment: comment || '', modifiedAt: new Date().toISOString() };
  res.json({ message: 'Review added/modified', review: book.reviews[username] });
});

// Task 9: Delete book review added by that particular user
app.delete('/books/:isbn/review', verifyTokenMiddleware, async (req, res) => {
  const username = req.user.username;
  const { isbn } = req.params;
  const book = books[isbn];
  if (!book) return res.status(404).json({ message: 'Book not found' });

  if (!book.reviews[username]) return res.status(404).json({ message: 'Review by user not found' });

  delete book.reviews[username];
  res.json({ message: 'Review deleted' });
});

/* ------------------------
   Start server
   ------------------------ */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Bookshop server running on http://localhost:${PORT}`);
});
