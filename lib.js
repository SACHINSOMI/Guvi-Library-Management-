
{
  "name": "guvi-library-system",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.12.1"
  },
  "scripts": {
    "dev": "vite",
    "start": "vite",
    "build": "vite build"
  }
}

// ===== vite.config.js =====
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()]
})

// ===== index.css =====
/* Minimal CSS, you can replace with Tailwind or your own styles */
:root{--bg:#f7fafc;--card:#ffffff;--muted:#6b7280}
*{box-sizing:border-box}
body{margin:0;font-family:Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial;background:var(--bg);color:#111}
.container{max-width:1100px;margin:36px auto;padding:16px}
.header{display:flex;justify-content:space-between;align-items:center}
.grid{display:grid;grid-template-columns:1fr 360px;gap:20px}
.card{background:var(--card);padding:16px;border-radius:12px;box-shadow:0 2px 8px rgba(0,0,0,0.06)}
.book-card{display:flex;gap:12px;align-items:flex-start;padding:12px;border-radius:8px}
.book-cover{width:64px;height:96px;background:#e2e8f0;border-radius:6px;flex-shrink:0}
.button{padding:8px 12px;border-radius:8px;border:none;cursor:pointer}
.input{width:100%;padding:10px;border-radius:8px;border:1px solid #e5e7eb}
.small{font-size:0.9rem;color:var(--muted)}

// ===== src/main.jsx =====
import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)

// ===== src/context/LibraryContext.jsx =====
import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { libraryReducer, initialState } from '../reducer/libraryReducer'

const LibraryContext = createContext()

export function useLibrary() {
  return useContext(LibraryContext)
}

export function LibraryProvider({ children }) {
  const [state, dispatch] = useReducer(libraryReducer, initialState, (init) => {
    try {
      const stored = localStorage.getItem('guvi_library_state')
      return stored ? JSON.parse(stored) : init
    } catch (e) {
      return init
    }
  })

  // persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('guvi_library_state', JSON.stringify(state))
    } catch (e) {
      // ignore write errors
    }
  }, [state])

  const value = { state, dispatch }
  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
}

// ===== src/reducer/libraryReducer.jsx =====
export const initialState = {
  books: [
    {
      id: '1',
      title: 'Clean Code',
      author: 'Robert C. Martin',
      description: 'A Handbook of Agile Software Craftsmanship',
      year: 2008,
      isbn: '9780132350884'
    },
    {
      id: '2',
      title: 'You Don\'t Know JS',
      author: 'Kyle Simpson',
      description: 'A deep dive into JavaScript',
      year: 2015,
      isbn: '9781491904244'
    }
  ],
  query: '',
  selectedBook: null
}

export function libraryReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      return { ...state, books: [action.payload, ...state.books] }
    }
    case 'REMOVE_BOOK': {
      return { ...state, books: state.books.filter(b => b.id !== action.payload) }
    }
    case 'SET_QUERY': {
      return { ...state, query: action.payload }
    }
    case 'SELECT_BOOK': {
      return { ...state, selectedBook: action.payload }
    }
    case 'UPDATE_BOOK': {
      return { ...state, books: state.books.map(b => b.id === action.payload.id ? action.payload : b) }
    }
    default:
      return state
  }
}

// ===== src/App.jsx =====
import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import { LibraryProvider } from './context/LibraryContext'
import Home from './pages/Home'
import SearchPage from './pages/SearchPage'
import BookDetails from './pages/BookDetails'

export default function App() {
  return (
    <LibraryProvider>
      <div className="container">
        <header className="header">
          <h1>Guvi Library Management</h1>
          <nav>
            <Link to="/" style={{marginRight:12}}>Home</Link>
            <Link to="/search">Search</Link>
          </nav>
        </header>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/book/:id" element={<BookDetails />} />
        </Routes>
      </div>
    </LibraryProvider>
  )
}

// ===== src/pages/Home.jsx =====
import React from 'react'
import BookList from '../shared/BookList'
import AddBookForm from '../shared/AddBookForm'

export default function Home() {
  return (
    <div className="grid">
      <div>
        <div className="card">
          <h2>All Books</h2>
          <BookList />
        </div>
      </div>

      <div>
        <div className="card">
          <h3>Add a Book</h3>
          <AddBookForm />
        </div>
        <div style={{height:20}} />
        <div className="card">
          <h3>About</h3>
          <p className="small">Built with React hooks: useState, useEffect, useContext, useReducer.</p>
        </div>
      </div>
    </div>
  )
}

// ===== src/pages/SearchPage.jsx =====
import React from 'react'
import SearchBar from '../shared/SearchBar'
import BookList from '../shared/BookList'

export default function SearchPage() {
  return (
    <div>
      <div className="card">
        <SearchBar />
      </div>
      <div style={{height:16}} />
      <div className="card">
        <BookList onlyMatching />
      </div>
    </div>
  )
}

// ===== src/pages/BookDetails.jsx =====
import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useLibrary } from '../context/LibraryContext'

export default function BookDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, dispatch } = useLibrary()
  const book = state.books.find(b => b.id === id)

  if (!book) return <div className="card">Book not found</div>

  function handleDelete() {
    dispatch({ type: 'REMOVE_BOOK', payload: id })
    navigate('/')
  }

  return (
    <div className="card">
      <button className="button" onClick={() => navigate(-1)}>← Back</button>
      <h2>{book.title}</h2>
      <p className="small">by {book.author} — {book.year}</p>
      <p>{book.description}</p>
      <p className="small">ISBN: {book.isbn}</p>
      <div style={{marginTop:12}}>
        <button className="button" onClick={handleDelete}>Delete</button>
      </div>
    </div>
  )
}

// ===== src/shared/SearchBar.jsx =====
import React, { useState } from 'react'
import { useLibrary } from '../context/LibraryContext'

export default function SearchBar() {
  const { state, dispatch } = useLibrary()
  const [localQuery, setLocalQuery] = useState(state.query || '')

  function handleSearch(e) {
    e.preventDefault()
    dispatch({ type: 'SET_QUERY', payload: localQuery })
  }

  return (
    <form onSubmit={handleSearch} style={{display:'flex',gap:8}}>
      <input className="input" placeholder="Search by title, author, ISBN..." value={localQuery} onChange={e => setLocalQuery(e.target.value)} />
      <button className="button" type="submit">Search</button>
    </form>
  )
}

// ===== src/shared/AddBookForm.jsx =====
import React, { useState } from 'react'
import { useLibrary } from '../context/LibraryContext'
import { v4 as uuid } from 'uuid'

export default function AddBookForm() {
  const { dispatch } = useLibrary()
  const [form, setForm] = useState({ title: '', author: '', description: '', year: '', isbn: '' })

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) return alert('Title is required')
    const newBook = { ...form, id: uuid(), year: form.year ? Number(form.year) : undefined }
    dispatch({ type: 'ADD_BOOK', payload: newBook })
    setForm({ title: '', author: '', description: '', year: '', isbn: '' })
  }

  return (
    <form onSubmit={handleSubmit} style={{display:'grid',gap:8}}>
      <input className="input" name="title" placeholder="Title" value={form.title} onChange={handleChange} />
      <input className="input" name="author" placeholder="Author" value={form.author} onChange={handleChange} />
      <input className="input" name="year" placeholder="Year" value={form.year} onChange={handleChange} />
      <input className="input" name="isbn" placeholder="ISBN" value={form.isbn} onChange={handleChange} />
      <textarea className="input" name="description" placeholder="Short description" value={form.description} onChange={handleChange} />
      <div style={{display:'flex',gap:8}}>
        <button className="button" type="submit">Add Book</button>
      </div>
    </form>
  )
}

// ===== src/shared/BookList.jsx =====
import React from 'react'
import { Link } from 'react-router-dom'
import { useLibrary } from '../context/LibraryContext'

function matchesQuery(book, q) {
  if (!q) return true
  const s = q.toLowerCase()
  return (book.title || '').toLowerCase().includes(s) || (book.author || '').toLowerCase().includes(s) || (book.isbn || '').toLowerCase().includes(s)
}

export default function BookList({ onlyMatching = false }) {
  const { state, dispatch } = useLibrary()
  const books = onlyMatching ? state.books.filter(b => matchesQuery(b, state.query)) : state.books

  if (books.length === 0) return <div className="small">No books found.</div>

  return (
    <div style={{display:'grid',gap:8}}>
      {books.map(book => (
        <div key={book.id} className="book-card card">
          <div className="book-cover" />
          <div style={{flex:1}}>
            <h4 style={{margin:0}}>{book.title}</h4>
            <div className="small">{book.author} • {book.year}</div>
            <p className="small">{book.description ? (book.description.length > 140 ? book.description.slice(0,140) + '…' : book.description) : ''}</p>
            <div style={{display:'flex',gap:8,marginTop:8}}>
              <Link to={`/book/${book.id}`}>Details</Link>
              <button className="button" onClick={() => dispatch({ type: 'REMOVE_BOOK', payload: book.id })}>Remove</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/