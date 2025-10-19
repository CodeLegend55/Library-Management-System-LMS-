document.addEventListener('DOMContentLoaded', () => {
    const API_URL = 'http://localhost:3000';

    // DOM elements
    const goToLoginBtn = document.getElementById('goToLoginBtn');
    const goToRegisterBtn = document.getElementById('goToRegisterBtn');
    const registerBtn = document.getElementById('registerBtn');
    const loginBtn = document.getElementById('loginBtn');
    const borrowBookBtnUser = document.getElementById('borrowBookBtnUser');
    const returnBookBtnUser = document.getElementById('returnBookBtnUser');
    const addBookBtn = document.getElementById('addBookBtn');
    const removeBookBtn = document.getElementById('removeBookBtn');
    
    const landingSection = document.getElementById('landing-section');
    const registerSection = document.getElementById('register-section');
    const loginSection = document.getElementById('login-section');
    const userSection = document.getElementById('user-section');
    const librarianSection = document.getElementById('librarian-section');

    let currentUserId = null;  // To store the logged-in user ID

    // Navigation from landing page to registration or login
    goToLoginBtn.addEventListener('click', () => {
        landingSection.classList.add('d-none');
        loginSection.classList.remove('d-none');
    });

    goToRegisterBtn.addEventListener('click', () => {
        landingSection.classList.add('d-none');
        registerSection.classList.remove('d-none');
    });

    // Registration event listener
    registerBtn.addEventListener('click', () => {
        const username = document.getElementById('reg-username').value;
        const password = document.getElementById('reg-password').value;
        const email = document.getElementById('reg-email').value;
        const address = document.getElementById('address').value;
        const phone = document.getElementById('phone').value;
        const role = document.getElementById('role').value;

        // Validate email format
        const emailPattern = /^[a-z0-9._%+-]+@gmail\.com$/;
        if (!emailPattern.test(email)) {
            alert('Please enter a valid email address in lowercase that ends with @gmail.com');
            return;
        }

        // Validate phone number format (10 digits)
        const phonePattern = /^\d{10}$/;
        if (!phonePattern.test(phone)) {
            alert('Please enter a valid 10-digit phone number.');
            return;
        }

        // Validate password constraints
        const passwordPattern = /^(?=.*[!@#$%^&*])(?=.{8,})(?=.*[a-zA-Z0-9]).*$/;
        if (!passwordPattern.test(password)) {
            alert('Password must be at least 8 characters long, contain at least one special character, and cannot contain only special characters.');
            return;
        }

        // Send registration request to the server
        fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password, email, address, phone, role })
        })
        .then(res => res.json())
        .then(data => {
            alert(data.message);
            if (data.message === 'Registration successful') {
                registerSection.classList.add('d-none');
                loginSection.classList.remove('d-none');
            }
        })
        .catch(err => console.error(err));
    });

    // Login event listener
    loginBtn.addEventListener('click', () => {
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

        fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        })
        .then(res => res.json())
        .then(data => {
            alert(data.message);
            if (data.message === 'Login successful') {
                currentUserId = data.userId;  // Store the logged-in user ID
                if (data.role === 'user') {
                    loginSection.classList.add('d-none');
                    userSection.classList.remove('d-none');
                    loadBooks('user');
                } else if (data.role === 'librarian') {
                    loginSection.classList.add('d-none');
                    librarianSection.classList.remove('d-none');
                    loadBooks('librarian');
                }
            }
        })
        .catch(err => console.error(err));
    });

    // Load books for users and librarians
    function loadBooks(role) {
        fetch(`${API_URL}/books`)
        .then(res => res.json())
        .then(books => {
            const bookList = role === 'user' ? document.getElementById('user-book-list') : document.getElementById('librarian-book-list');
            bookList.innerHTML = '';  // Clear the previous list
            books.forEach(book => {
                const bookItem = document.createElement('div');
                bookItem.className = 'list-group-item';
                bookItem.textContent = `ID: ${book.id}, Title: ${book.title}, Author: ${book.author}, Borrowed: ${book.borrowed ? 'Yes' : 'No'}`;
                bookList.appendChild(bookItem);
            });
        });
    }

    // Borrow book event listener (User)
    borrowBookBtnUser.addEventListener('click', () => {
        const bookId = document.getElementById('userBookId').value;

        fetch(`${API_URL}/borrow`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bookId: parseInt(bookId), userId: currentUserId })  // Pass userId for borrowing
        })
        .then(res => res.json())
        .then(data => {
            alert(data.message);
            loadBooks('user');
        })
        .catch(err => console.error(err));
    });

    // Return book event listener (User)
    returnBookBtnUser.addEventListener('click', () => {
        const bookId = document.getElementById('userBookId').value;

        fetch(`${API_URL}/return`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bookId: parseInt(bookId), userId: currentUserId })  // Pass userId for returning
        })
        .then(res => res.json())
        .then(data => {
            alert(data.message);
            loadBooks('user');
        })
        .catch(err => console.error(err));
    });

    // Add book event listener (Librarian)
    addBookBtn.addEventListener('click', () => {
        const title = document.getElementById('newBookTitle').value;
        const author = document.getElementById('newBookAuthor').value;

        fetch(`${API_URL}/add-book`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, author })
        })
        .then(res => res.json())
        .then(data => {
            alert(data.message);
            loadBooks('librarian');
        })
        .catch(err => console.error(err));
    });

    // Remove book event listener (Librarian)
    removeBookBtn.addEventListener('click', () => {
        const bookId = document.getElementById('librarianBookId').value; // Assuming you have an input for the book ID to remove

        fetch(`${API_URL}/remove-book`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bookId: parseInt(bookId) })
        })
        .then(res => res.json())
        .then(data => {
            alert(data.message);
            loadBooks('librarian');  // Reload the list of books after attempting to remove
        })
        .catch(err => console.error(err));
    });
});