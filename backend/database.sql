-- Create database
CREATE DATABASE IF NOT EXISTS cafeteria_kiosko;
USE cafeteria_kiosko;

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image VARCHAR(255),
    category_id INT NOT NULL,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    UNIQUE KEY unique_product (name, category_id)
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(100),
    total DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Insert sample data
INSERT INTO categories (name, description) VALUES 
('Bebidas Calientes', 'Café y otras bebidas calientes'),
('Bebidas Frías', 'Bebidas frías y frappés'),
('Postres', 'Dulces y pasteles'),
('Snacks', 'Bocadillos salados');

INSERT INTO products (name, description, price, category_id, active) VALUES
('Café Espresso', 'Shot de espresso fuerte e intenso, perfecto para amantes del café', 1.50, 1, 1),
('Café Latte', 'Espresso suave con leche vaporizada y espuma ligera', 2.00, 1, 1),
('Café Capuccino', 'Espresso rico con espuma de leche espesa y cremosa', 2.00, 1, 1),
('Chocolate Caliente', 'Chocolate caliente con crema batida y cacao', 1.75, 1, 1),
('Té Verde', 'Té verde orgánico con antioxidantes naturales', 1.50, 1, 1),
('Frappé de Café', 'Café helado mezclado con hielo y leche', 2.65, 2, 1),
('Frappé de Chocolate', 'Batido cremoso de chocolate con crema batida', 2.65, 2, 1),
('Licuado de Fresa', 'Licuado fresco de fresa con fruta real', 2.35, 2, 1),
('Agua de Horchata', 'Bebida tradicional mexicana de arroz con leche y canela', 1.50, 2, 1),
('Pastel de Chocolate', 'Pastel decadente de chocolate con glaseado de ganache', 2.65, 3, 1),
('Cheesecake', 'Cheesecake cremoso estilo New York con fresa', 2.95, 3, 1),
('Galletas', 'Galletas recién horneadas con chispas de chocolate', 1.20, 3, 1),
('Croissant', 'Croissant francés mantecoso, hojaldrado y delicioso', 1.50, 4, 1),
('Sandwich', 'Sándwich de jamón y queso con lechuga fresca', 2.35, 4, 1);
