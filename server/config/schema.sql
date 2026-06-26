-- Disable foreign key checks for dropping tables
SET FOREIGN_KEY_CHECKS = 0;

-- Drop tables in reverse order of dependencies
DROP TABLE IF EXISTS wishlists;
DROP TABLE IF EXISTS guide_reviews;
DROP TABLE IF EXISTS brochure_reviews;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS booking_agreements;
DROP TABLE IF EXISTS chats;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS brochure_availability;
DROP TABLE IF EXISTS brochure_images;
DROP TABLE IF EXISTS brochure_languages;
DROP TABLE IF EXISTS brochures;
DROP TABLE IF EXISTS user_languages;
DROP TABLE IF EXISTS message_templates;
DROP TABLE IF EXISTS users;

-- Enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- 1. users
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NULL,
    provider VARCHAR(50) NULL,
    provider_id VARCHAR(255) NULL,
    name VARCHAR(100) NOT NULL,
    profile_image VARCHAR(500) NULL,
    gender ENUM('male','female','other') NULL,
    birth_date DATE NULL,
    nationality VARCHAR(100) NULL,
    points INT DEFAULT 0,
    email_verified TINYINT(1) DEFAULT 0,
    fcm_token VARCHAR(255) NULL,
    created_at DATETIME DEFAULT NOW(),
    updated_at DATETIME DEFAULT NOW() ON UPDATE NOW()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. message_templates (No FKs)
CREATE TABLE message_templates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    content VARCHAR(255) NOT NULL,
    sort_order INT DEFAULT 0,
    is_active TINYINT(1) DEFAULT 1,
    created_at DATETIME DEFAULT NOW(),
    updated_at DATETIME DEFAULT NOW() ON UPDATE NOW()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. user_languages
CREATE TABLE user_languages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    language VARCHAR(50) NOT NULL,
    level ENUM('native','conversational','translation') NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. brochures
CREATE TABLE brochures (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    thumbnail VARCHAR(500) NOT NULL,
    content LONGTEXT NOT NULL,
    online_available TINYINT(1) DEFAULT 0,
    online_price INT NULL,
    offline_available TINYINT(1) DEFAULT 0,
    offline_price INT NULL,
    region VARCHAR(100) NOT NULL,
    language_level ENUM('native','conversational','translation') NOT NULL,
    status ENUM('active','inactive') DEFAULT 'active',
    created_at DATETIME DEFAULT NOW(),
    updated_at DATETIME DEFAULT NOW() ON UPDATE NOW(),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. brochure_languages
CREATE TABLE brochure_languages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    brochure_id INT NOT NULL,
    language VARCHAR(50) NOT NULL,
    FOREIGN KEY (brochure_id) REFERENCES brochures(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. brochure_images
CREATE TABLE brochure_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    brochure_id INT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    sort_order INT DEFAULT 0,
    created_at DATETIME DEFAULT NOW(),
    FOREIGN KEY (brochure_id) REFERENCES brochures(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. brochure_availability
CREATE TABLE brochure_availability (
    id INT AUTO_INCREMENT PRIMARY KEY,
    brochure_id INT NOT NULL,
    day_of_week TINYINT NULL,
    specific_date DATE NULL,
    is_available TINYINT(1) DEFAULT 1,
    created_at DATETIME DEFAULT NOW(),
    FOREIGN KEY (brochure_id) REFERENCES brochures(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. bookings
CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    traveler_id INT NOT NULL,
    guide_id INT NOT NULL,
    brochure_id INT NOT NULL,
    mode ENUM('online','offline') NOT NULL,
    status ENUM('pending','confirmed','cancelled','completed') NOT NULL DEFAULT 'pending',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    price INT NOT NULL,
    payment_id INT NULL,
    created_at DATETIME DEFAULT NOW(),
    updated_at DATETIME DEFAULT NOW() ON UPDATE NOW(),
    FOREIGN KEY (traveler_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (guide_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (brochure_id) REFERENCES brochures(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. chats
CREATE TABLE chats (
    id INT AUTO_INCREMENT PRIMARY KEY,
    traveler_id INT NOT NULL,
    guide_id INT NOT NULL,
    brochure_id INT NOT NULL,
    booking_id INT NULL,
    travel_date DATE NOT NULL,
    party_size INT NOT NULL,
    request TEXT NULL,
    status ENUM('inquiring','booked') DEFAULT 'inquiring',
    created_at DATETIME DEFAULT NOW(),
    FOREIGN KEY (traveler_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (guide_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (brochure_id) REFERENCES brochures(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. booking_agreements
CREATE TABLE booking_agreements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    chat_id INT NOT NULL,
    proposed_by INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    price INT NOT NULL,
    note TEXT NULL,
    status ENUM('proposed','accepted','rejected') DEFAULT 'proposed',
    created_at DATETIME DEFAULT NOW(),
    FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
    FOREIGN KEY (proposed_by) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. messages
CREATE TABLE messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    chat_id INT NOT NULL,
    sender_id INT NOT NULL,
    content TEXT NULL,
    content_type ENUM('text','image','link') DEFAULT 'text',
    image_url VARCHAR(500) NULL,
    is_read TINYINT(1) DEFAULT 0,
    created_at DATETIME DEFAULT NOW(),
    FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. brochure_reviews
CREATE TABLE brochure_reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    brochure_id INT NOT NULL,
    booking_id INT NOT NULL,
    reviewer_id INT NOT NULL,
    rating TINYINT NOT NULL,
    comment TEXT NULL,
    created_at DATETIME DEFAULT NOW(),
    UNIQUE KEY (booking_id, reviewer_id),
    FOREIGN KEY (brochure_id) REFERENCES brochures(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. guide_reviews
CREATE TABLE guide_reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    guide_id INT NOT NULL,
    booking_id INT NOT NULL,
    reviewer_id INT NOT NULL,
    rating TINYINT NOT NULL,
    comment TEXT NULL,
    created_at DATETIME DEFAULT NOW(),
    UNIQUE KEY (booking_id, reviewer_id),
    FOREIGN KEY (guide_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. wishlists
CREATE TABLE wishlists (
  id              INT PRIMARY KEY AUTO_INCREMENT,
  user_id         INT NOT NULL,
  brochure_id     INT NOT NULL,
  created_at      DATETIME DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (brochure_id) REFERENCES brochures(id),
  UNIQUE KEY unique_wishlist (user_id, brochure_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
