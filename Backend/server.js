const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const db = new sqlite3.Database('./library.db');

app.use(cors());
app.use(bodyParser.json());

// Initialize the database and create tables if they don't exist
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        address TEXT NOT NULL,
        phone TEXT NOT NULL,
        role TEXT NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        borrowed INTEGER DEFAULT 0,
        borrowed_by INTEGER DEFAULT NULL,  -- To track which user borrowed the book
        UNIQUE (title, author)
    )`);
});

// Registration route
app.post('/register', (req, res) => {
    const { username, password, email, address, phone, role } = req.body;
    if (!username || !password || !email || !address || !phone || !role) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    // Validate email format
    const emailPattern = /^[a-z0-9._%+-]+@gmail\.com$/; // Only lowercase letters allowed
    if (!emailPattern.test(email)) {
        return res.status(400).json({ message: 'Email must be in lowercase and end with @gmail.com' });
    }

    // Validate phone number format (10 digits)
    const phonePattern = /^\d{10}$/; // Only allow exactly 10 digits
    if (!phonePattern.test(phone)) {
        return res.status(400).json({ message: 'Please enter a valid 10-digit phone number.' });
    }

    // Validate password constraints
    const passwordPattern = /^(?=.*[!@#$%^&*])(?=.{8,})(?=.*[a-zA-Z0-9]).*$/; // At least 8 characters, 1 special character, no other special characters
    if (!passwordPattern.test(password)) {
        return res.status(400).json({ message: 'Password must be at least 8 characters long, contain at least one special character, and cannot contain only special characters.' });
    }

    const stmt = db.prepare(`INSERT INTO users (username, password, email, address, phone, role) VALUES (?, ?, ?, ?, ?, ?)`);
    stmt.run(username, password, email, address, phone, role, function(err) {
        if (err) {
            return res.status(400).json({ message: 'User already exists' });
        }
        res.json({ message: 'Registration successful' });
    });
    stmt.finalize();
});

// Login route
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    db.get(`SELECT * FROM users WHERE username = ? AND password = ?`, [username, password], (err, user) => {
        if (err || !user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        res.json({ message: 'Login successful', role: user.role, userId: user.id });  // Include userId for further operations
    });
});

// Get all books
app.get('/books', (req, res) => {
    db.all(`SELECT * FROM books`, (err, books) => {
        if (err) {
            return res.status(500).json({ message: 'Error retrieving books' });
        }
        res.json(books);
    });
});

// Borrow a book
app.post('/borrow', (req, res) => {
    const { bookId, userId } = req.body;  // userId is required to track who is borrowing
    db.get(`SELECT * FROM books WHERE id = ?`, [bookId], (err, book) => {
        if (err || !book) {
            return res.status(400).json({ message: 'Book not found' });
        }
        if (book.borrowed) {
            return res.status(400).json({ message: 'Book is already borrowed' });
        }

        // Update book with borrowed status and store the userId who borrowed it
        db.run(`UPDATE books SET borrowed = 1, borrowed_by = ? WHERE id = ?`, [userId, bookId], (err) => {
            if (err) {
                return res.status(500).json({ message: 'Error borrowing the book' });
            }
            res.json({ message: 'Book borrowed successfully' });
        });
    });
});

// Return a book
app.post('/return', (req, res) => {
    const { bookId, userId } = req.body;  // userId is required to check who is returning the book
    db.get(`SELECT * FROM books WHERE id = ?`, [bookId], (err, book) => {
        if (err || !book) {
            return res.status(400).json({ message: 'Book not found' });
        }
        if (!book.borrowed) {
            return res.status(400).json({ message: 'Book is not borrowed' });
        }
        if (book.borrowed_by !== userId) {
            return res.status(403).json({ message: 'You did not borrow this book, so you cannot return it.' });
        }

        // Proceed to return the book
        db.run(`UPDATE books SET borrowed = 0, borrowed_by = NULL WHERE id = ?`, [bookId], (err) => {
            if (err) {
                return res.status(500).json({ message: 'Error returning the book' });
            }
            res.json({ message: 'Book returned successfully' });
        });
    });
});

// Add a new book (Librarian only)
app.post('/add-book', (req, res) => {
    const { title, author } = req.body;
    if (!title || !author) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    // Convert title and author to lowercase for case-insensitive comparison
    const lowerCaseTitle = title.toLowerCase();
    const lowerCaseAuthor = author.toLowerCase();

    // Check for existing book with the same title and author (case insensitive)
    db.get(`SELECT * FROM books WHERE LOWER(title) = ? AND LOWER(author) = ?`, [lowerCaseTitle, lowerCaseAuthor], (err, book) => {
        if (err) {
            return res.status(500).json({ message: 'Error checking for duplicate books' });
        }
        if (book) {
            return res.status(400).json({ message: 'This book already exists in the library.' });
        }

        // Proceed to add the book if it does not exist
        const stmt = db.prepare(`INSERT INTO books (title, author) VALUES (?, ?)`);
        stmt.run(title, author, function(err) {
            if (err) {
                return res.status(500).json({ message: 'Error adding the book' });
            }
            res.json({ message: 'Book added successfully' });
        });
        stmt.finalize();
    });
});

// Remove a book (Librarian only)
app.post('/remove-book', (req, res) => {
    const { bookId } = req.body;

    // Check if any books exist
    db.all(`SELECT * FROM books`, (err, books) => {
        if (err) {
            return res.status(500).json({ message: 'Error retrieving books' });
        }
        if (books.length === 0) {
            return res.status(400).json({ message: 'There are no books to remove.' });
        }
    });

    db.get(`SELECT * FROM books WHERE id = ?`, [bookId], (err, book) => {
        if (err || !book) {
            return res.status(400).json({ message: 'Book not found.' });
        }
        if (book.borrowed) {
            return res.status(400).json({ message: 'The book is currently borrowed. You cannot remove it.' });
        }

        db.run(`DELETE FROM books WHERE id = ?`, [bookId], (err) => {
            if (err) {
                return res.status(500).json({ message: 'Error removing the book.' });
            }
            res.json({ message: 'Book removed successfully.' });
        });
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});