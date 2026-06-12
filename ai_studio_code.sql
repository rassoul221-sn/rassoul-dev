-- Table des utilisateurs (sans champs Stripe)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'USER', -- 'USER' ou 'ADMIN'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des salles de classes
CREATE TABLE classrooms (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des cours associés aux salles
CREATE TABLE lessons (
    id SERIAL PRIMARY KEY,
    classroom_id INTEGER REFERENCES classrooms(id) ON DELETE CASCADE,
    title VARCHAR(100) NOT NULL,
    content TEXT NOT NULL, -- Contenu du cours en Markdown ou HTML
    lesson_order INTEGER NOT NULL
);

-- Table des exercices
CREATE TABLE exercises (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    difficulty VARCHAR(20) NOT NULL, -- 'Débutant', 'Intermédiaire', 'Avancé'
    instruction TEXT NOT NULL,
    solution TEXT NOT NULL
);