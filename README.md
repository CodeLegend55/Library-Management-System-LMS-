# Library Management System (LMS)

A full-stack web application enabling users to browse and borrow books while librarians manage inventory, built with Node.js, Express, SQLite, and vanilla JavaScript for seamless library operations.

## 📚 Tech Stack

### Frontend
- **HTML5** - Structure and content
- **CSS3** - Styling and layout
- **JavaScript (Vanilla)** - Client-side logic
- **Bootstrap 4.5.2** - Responsive UI framework

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web application framework
- **SQLite3** - Lightweight database
- **CORS** - Cross-origin resource sharing
- **Body-parser** - Request body parsing middleware

## ✨ Features

### User Features
- **Register** - Create a new account as User or Librarian
- **Login** - Secure authentication
- **View Books** - Browse all available books in the library
- **Borrow Books** - Check out available books
- **Return Books** - Return borrowed books

### Librarian Features
- **Add Books** - Add new books to the library inventory
- **Remove Books** - Delete books from the library (only if not borrowed)
- **View All Books** - See complete book list with borrowing status
- **Manage Inventory** - Full control over library catalog

## 🔒 Validation Rules

- **Email**: Must be lowercase and end with `@gmail.com`
- **Password**: Minimum 8 characters with at least one special character
- **Phone Number**: Must be exactly 10 digits
- **Duplicate Prevention**: Cannot add books with the same title and author

## 🚀 How to Run

### Prerequisites
- Node.js and npm installed on your system

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd LSM-2
   ```

2. **Install backend dependencies**
   ```bash
   cd Backend
   npm install
   ```

3. **Start the backend server**
   ```bash
   npm start
   ```
   The server will run on `http://localhost:3000`

4. **Open the frontend**
   - Open `index.html` in your web browser
   - Or use a live server extension in your code editor

## 📁 Project Structure

```
LSM-2/
├── Backend/
│   ├── server.js          # Express server and API routes
│   ├── package.json       # Dependencies and scripts
│   └── library.db         # SQLite database (auto-generated)
├── index.html             # Main HTML file
├── style.css              # Custom styles
├── app.js                 # Frontend JavaScript
├── .gitignore             # Git ignore rules
└── README.md              # Project documentation
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register a new user |
| POST | `/login` | User login |
| GET | `/books` | Get all books |
| POST | `/borrow` | Borrow a book |
| POST | `/return` | Return a book |
| POST | `/add-book` | Add a new book (Librarian only) |
| POST | `/remove-book` | Remove a book (Librarian only) |

## 👥 User Roles

- **User**: Can view, borrow, and return books
- **Librarian**: Can add and remove books, plus all user permissions

## 📝 License

This project is created for academic purposes at VIT-AP University.

## 👨‍💻 Author

Murali Machineni (CodeLegend55)
