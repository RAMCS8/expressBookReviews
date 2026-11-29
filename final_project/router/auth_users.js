const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
//write code to check is the username is valid
// Filter the users array for any user with the same username
  let userswithsamename = users.filter((user) => {
    return user.username === username;
  });
  // Return true if any user with the same username is found, otherwise false
  if (userswithsamename.length > 0) {
    return true;
  } else {
      return false;
  }
}

const authenticatedUser = (username,password)=>{ //returns boolean
//write code to check if username and password match the one we have in records.
// Filter the users array for any user with the same username and password
  let validusers = users.filter((user) => {
    return (user.username === username && user.password === password);
  });
  // Return true if any valid user is found, otherwise false
  if (validusers.length > 0) {
    return true;
  } else {
      return false;
  }
}

//only registered users can login
regd_users.post("/login", (req,res) => {
  //Write your code here
  const username = req.body.username;
  const password = req.body.password;

  //check if username or password is missing
  if(!username || !password) {
    return res.status(400).send(JSON.stringify({ message: "Username and password are required"}));
  }

  //validate username and password
  if (authenticatedUser(username, password)) {
    // generate a JWT access token signed with "access" matching index.js
    const accessToken = jwt.sign(
      { data: password },
      "access",
      {expiresIn: 60 * 60}
    );

    // save token and username into the session
    req.session.authorization = {
      accessToken,
      username
    };

    return res.status(200).send(JSON.stringify({message: "User successfully logged in"}))
  } else {
      return res.status(401).send(JSON.stringify({ message: "Invalid login. Check username and password"}))
  }
 
});

// Add or modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  //Write your code here

  const isbn = req.params.isbn;
  const review = req.query.review;
  const username = req.session.authorization.username;

  // check if book exists
  if (!books[isbn]) {
    return res.status(404).send(JSON.stringify({ message: "Book not found" }));
  }
  
  // check if review query parameter was provided
  if (!review) {
    return res.status(400).json({ message: "Review query parameter is required" });
  }

  //add or overwrite the review under this username
  books[isbn].reviews[username] = review;

  return res.status(200).send(JSON.stringify({
    message: `The review for the book with ISBN ${isbn} has been updated.`,
    reviews: books[isbn].reviews
  }));
});

// Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const username = req.session.authorization.username;

  // 1. Check if the book exists
  if (!books[isbn]) {
    return res.status(404).send(JSON.stringify({ message: "Book not found" }));
  }

  // 2. Check if this logged-in user actually has a review on this book
  if (!books[isbn].reviews[username]) {
    return res.status(404).send(JSON.stringify({ message: "No review found for this user on this book" }));
  }

  // 3. Delete only the review belonging to the session username
  delete books[isbn].reviews[username];

  return res.status(200).send(JSON.stringify({
    message: `Reviews for the ISBN ${isbn} posted by the user ${username} deleted.`,
    reviews: books[isbn].reviews
  }));
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
