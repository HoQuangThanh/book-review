// books-data.js
// Simple in-memory store. In a real app we'd use a DB.

const books = {
  "9780140449136": {
    isbn: "9780140449136",
    title: "The Odyssey",
    author: "Homer",
    reviews: {
      // username: { rating: 5, comment: "…" }
    }
  },
  "9780140449266": {
    isbn: "9780140449266",
    title: "The Iliad",
    author: "Homer",
    reviews: {}
  },
  "9780596007126": {
    isbn: "9780596007126",
    title: "Head First Design Patterns",
    author: "Eric Freeman, Elisabeth Robson",
    reviews: {}
  },
  "9780131103627": {
    isbn: "9780131103627",
    title: "The C Programming Language",
    author: "Brian W. Kernighan, Dennis M. Ritchie",
    reviews: {}
  }
};

module.exports = { books };