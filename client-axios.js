// client-axios.js
const axios = require('axios');
const BASE = 'http://localhost:3000';

// Task 10: Get all books – Using async callback function (we implement a function that accepts a callback)
async function getAllBooksCallback(cb) {
  try {
    const resp = await axios.get(`${BASE}/books`);
    // emulate an async callback style
    setTimeout(() => cb(null, resp.data), 0);
  } catch (err) {
    setTimeout(() => cb(err), 0);
  }
}

// Task 11: Search by ISBN – Using Promises
function searchByISBN(isbn) {
  return axios.get(`${BASE}/books/isbn/${encodeURIComponent(isbn)}`)
    .then(r => r.data);
}

// Task 12: Search by Author – Using async/await
async function searchByAuthor(author) {
  const resp = await axios.get(`${BASE}/books/author/${encodeURIComponent(author)}`);
  return resp.data;
}

// Task 13: Search by Title – Using async/await
async function searchByTitle(title) {
  const resp = await axios.get(`${BASE}/books/title/${encodeURIComponent(title)}`);
  return resp.data;
}

/* Example runs (uncomment to test via `node client-axios.js`) */
if (require.main === module) {
  // 10
  getAllBooksCallback((err, books) => {
    if (err) return console.error('Callback error:', err.message || err);
    console.log('Task 10 - all books:', books);
  });

  // 11
  searchByISBN('9780140449136')
    .then(book => console.log('Task 11 - book by ISBN:', book))
    .catch(e => console.error('Task 11 error:', e.response ? e.response.data : e.message));

  // 12
  (async () => {
    const byAuthor = await searchByAuthor('Homer');
    console.log('Task 12 - search by author:', byAuthor);
  })();

  // 13
  (async () => {
    const byTitle = await searchByTitle('Design Patterns');
    console.log('Task 13 - search by title:', byTitle);
  })();
}

module.exports = { getAllBooksCallback, searchByISBN, searchByAuthor, searchByTitle };
