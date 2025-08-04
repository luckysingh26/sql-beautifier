# SQL Beautifier ✨

A beautiful, modern web application for formatting and beautifying SQL queries with syntax highlighting and multiple SQL dialect support.

![SQL Beautifier](https://img.shields.io/badge/SQL-Beautifier-blue?style=for-the-badge&logo=sql)
![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=for-the-badge&logo=node.js)
![Express](https://img.shields.io/badge/Express-4.18+-black?style=for-the-badge&logo=express)

## 🌟 Features

- **Beautiful Modern UI** - Glassmorphism design with smooth animations
- **Multiple SQL Dialects** - Support for MySQL, PostgreSQL, SQLite, BigQuery, and more
- **Syntax Highlighting** - Colored syntax highlighting for better readability
- **Real-time Formatting** - Instant SQL query formatting
- **Keyboard Shortcuts** - Quick formatting with Ctrl+Enter
- **Copy to Clipboard** - One-click copy of formatted SQL
- **Download Support** - Save formatted queries as .sql files
- **Sample Queries** - Built-in sample queries for testing
- **Responsive Design** - Works perfectly on desktop and mobile devices
- **Error Handling** - Clear error messages for invalid SQL

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed on your system
- npm or yarn package manager

### Installation

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd sql-beautifier
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the application**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Development Mode

For development with auto-restart on file changes:
```bash
npm run dev
```

## 🎯 Usage

### Basic Formatting

1. **Paste your SQL query** into the left textarea
2. **Select your SQL dialect** from the dropdown (optional)
3. **Choose keyword case** (uppercase or lowercase)
4. **Click "Format SQL"** or press `Ctrl+Enter`
5. **View the formatted result** in the right panel

### Keyboard Shortcuts

- `Ctrl+Enter` - Format SQL query
- `Ctrl+S` - Format SQL query (alternative)
- `Ctrl+L` - Clear input
- `Ctrl+D` - Load sample query

### Features

#### SQL Dialects Supported
- Standard SQL
- MySQL
- PostgreSQL
- SQLite
- MariaDB
- BigQuery
- DB2
- N1QL
- PL/SQL
- Redshift
- Spark
- T-SQL

#### Formatting Options
- **Keyword Case**: Uppercase or lowercase SQL keywords
- **Indentation**: 2 spaces, 4 spaces, or tabs
- **Dialect-specific formatting**: Optimized for each SQL variant

#### Export Options
- **Copy to Clipboard**: One-click copy with syntax highlighting
- **Download as File**: Save as .sql file with timestamp

## 🛠️ Technical Details

### Backend
- **Node.js** with Express.js server
- **sql-formatter** library for SQL formatting
- **CORS** enabled for cross-origin requests
- **RESTful API** with JSON responses

### Frontend
- **Vanilla JavaScript** (no frameworks)
- **Prism.js** for syntax highlighting
- **CSS3** with modern features (Grid, Flexbox, CSS Variables)
- **Responsive design** with mobile-first approach

### API Endpoints

#### POST `/api/format`
Formats SQL queries with specified options.

**Request Body:**
```json
{
  "sql": "SELECT * FROM users WHERE id = 1",
  "dialect": "mysql",
  "uppercase": false,
  "linesBetweenQueries": 2
}
```

**Response:**
```json
{
  "formatted": "SELECT\n  *\nFROM\n  users\nWHERE\n  id = 1;",
  "original": "SELECT * FROM users WHERE id = 1",
  "dialect": "mysql",
  "uppercase": false
}
```

#### GET `/api/health`
Health check endpoint.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 📁 Project Structure

```
sql-beautifier/
├── public/
│   ├── index.html      # Main HTML file
│   ├── styles.css      # CSS styles
│   └── script.js       # Frontend JavaScript
├── server.js           # Express server
├── package.json        # Dependencies and scripts
└── README.md          # This file
```

## 🎨 Customization

### Styling
The application uses CSS custom properties for easy theming. Main color variables are defined in `public/styles.css`:

```css
:root {
  --primary-color: #4ecdc4;
  --secondary-color: #45b7d1;
  --background-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```

### Adding New SQL Dialects
The application uses the `sql-formatter` library which supports many SQL dialects. To add support for new dialects, check the library documentation.

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Change port in server.js or use different port
   PORT=3001 npm start
   ```

2. **Dependencies not installed**
   ```bash
   npm install
   ```

3. **Node.js version too old**
   ```bash
   # Update Node.js to version 18 or higher
   node --version
   ```

### Error Messages

- **"SQL query is required"** - Make sure you've entered a SQL query
- **"Failed to format SQL query"** - Check your SQL syntax
- **"No formatted SQL to copy"** - Format a query first before copying

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [sql-formatter](https://github.com/sql-formatter-org/sql-formatter) - SQL formatting library
- [Prism.js](https://prismjs.com/) - Syntax highlighting
- [Inter Font](https://rsms.me/inter/) - Beautiful typography

## 📞 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section above
2. Search existing issues
3. Create a new issue with detailed information

---

**Made with ❤️ for the SQL community** 