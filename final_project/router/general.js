const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require('axios');


public_users.post("/register", (req,res) => {
const username = req.body.username;
const password = req.body.password;

    //check if username or password is missing
    if (!username || !password) {
        return res.status(400).send(JSON.stringify({ message: "Username and password are required." }));
    }

    //check if user already exist
    //.some() returns a simple true or false and stops as soon as it finds one match. 
    //.filter() checks every item and builds a new array of all matches (ideal when you actually need the matching objects, like getting all books by an author).
    const userExists = users.some((user) => user.username === username);

    if (userExists) {
      return res.status(400).send(JSON.stringify({message: "User already exists!"}));
    }

    //register the new user
    users.push({ username: username, password: password });
    return res.status(200).send(JSON.stringify({message: "User successfully registered. Now you can login"}));
});

// Helper endpoint returning raw books (if calling via axios.get)
public_users.get('/books-data', (req, res) => {
  return res.status(200).json(books);
});

// Get all books using async/await with Axios
public_users.get('/', async function (req, res) {
  try {
    const response = await axios.get('http://localhost:5000/books-data');
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error fetching book list", error: error.message });
  }
});


// Get book details based on ISBN using async-await with Axios
public_users.get('/isbn/:isbn', async function (req, res) {
  const isbn = req.params.isbn;

  try {
    const response = await axios.get('http://localhost:5000/books-data');
    const book = response.data[isbn];

    if (book) {
      return res.status(200).send(JSON.stringify(book, null, 4));
    } else {
      return res.status(404).json({ message: "Book not found" });
    }
  } catch (error) {
    return res.status(500).json({ message: "Error fetching book details", error: error.message });
  }
});
  
// Get book details based on author using async-await with Axios
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author.toLowerCase();
  //.filter() checks every item and builds a new array of all matches (ideal when you actually need the matching objects, like getting all books by an author).
  try {
    const response = await axios.get('http://localhost:5000/books-data');
    const matchingBooks = Object.values(response.data).filter(
      (book) => book.author.toLowerCase() === author
    );

    if (matchingBooks.length === 0) {
      return res.status(404).json({ message: "Author not found" });
    }

    return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error fetching books by author", error: error.message });
  }
});

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
  //Write your code here
  const title = req.params.title.toLowerCase();
  const matchingTitle = Object.values(books).filter(
    book => book.title.toLowerCase() === title
  );

  if (matchingTitle.length === 0) {
    return res.status(404).send(JSON.stringify({message: "Title not found"}));
  }

  return res.status(200).send(JSON.stringify(matchingTitle, null, 4));
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  //Write your code here
  const book = books[req.params.isbn];
  if (book) {
    return res.status(200).send(JSON.stringify(book.reviews, null, 4));
  }
  return res.status(404).json({message: "No Book found"});
});

module.exports.general = public_users;
