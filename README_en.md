# CD4 Todo Application

A full-stack todo application based on Express.js + Vue 3 + MySQL, supporting user authentication, task management, and soft delete functionality.

## Features

- ✅ User registration and login
- ✅ JWT authentication
- ✅ Todo CRUD operations
- ✅ Task sorting and drag-and-drop
- ✅ Soft delete functionality
- ✅ Responsive frontend
- ✅ CORS support

## Tech Stack

### Backend
- **Framework**: Express.js (Node.js)
- **Database**: MySQL 5.7+
- **Authentication**: JWT (jsonwebtoken)
- **Password hashing**: bcryptjs
- **Database driver**: mysql2/promise
- **CORS**: Cross-origin request support

### Frontend
- **Framework**: Vue 3 (CDN)
- **Drag-and-drop**: Sortable.js
- **Styling**: CSS
- **HTTP client**: Native fetch API

## Project Structure

```
cd4/
├── server.js          - Express backend server with all API routes
├── app.js             - Vue 3 frontend application (CDN loaded Vue)
├── index.html         - Frontend entry point
├── style.css          - Frontend styles
├── package.json       - Node.js dependency configuration
├── .gitignore         - Git ignore file configuration
└── README.md          - Project documentation
```

## Prerequisites

- Node.js 14+
- MySQL 5.7+
- Git

## Installation and Running

### 1. Clone the project
```bash
git clone https://github.com/sjsh-jason/cd4-project.git
cd cd4-project
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create a `.env` file and add the following configuration:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=admin123
DB_NAME=todo_app
JWT_SECRET=your-super-secret-key
PORT=3000
```

### 4. Initialize database
```bash
mysql -u root -p < init.sql
```

### 5. Start the application
```bash
npm start
```

Application runs at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user information

### Todo Tasks
- `GET /api/todos` - Get all todo tasks
- `POST /api/todos` - Create new task
- `PUT /api/todos/:id` - Update task
- `DELETE /api/todos/:id` - Soft delete task
- `PUT /api/todos/:id/restore` - Restore deleted task
- `GET /api/todos/deleted` - Get deleted tasks

## Database Design

### users table
Stores user information:
- id, username, password_hash

### todos table
Todo items:
- id, text, done, deleted, sort_order, created_at, updated_at, deleted_at, created_by, updated_by

## Soft Delete
Tasks are marked as deleted using the `deleted` field instead of being physically deleted, allowing for restoration.

## Security Considerations

- JWT secret set through environment variables
- Passwords hashed using bcryptjs
- Parameterized queries prevent SQL injection
- JWT validation middleware protects authenticated routes

## Development Commands

### Start application
```bash
npm start
```

### Database initialization
```bash
# Initial setup
mysql -u root -p < init.sql

# Upgrade from older version (add soft delete feature)
mysql -u root -p < migrate.sql
```

## Contribution Guidelines

1. Fork the project
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contact

For questions or suggestions, please contact through GitHub Issues.
