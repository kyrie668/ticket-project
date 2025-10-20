-- 创建数据库
CREATE DATABASE IF NOT EXISTS concert_ticket_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE concert_ticket_system;

-- 创建默认管理员用户
-- 密码: admin123 (已加密)
INSERT INTO users (username, email, password, role, status, created_at, updated_at) VALUES 
('admin', 'admin@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'active', NOW(), NOW());

-- 插入示例场馆数据
INSERT INTO venues (name, address, city, capacity, description, phone, email, status, created_at, updated_at) VALUES 
('国家体育场', '北京市朝阳区国家体育场北路1号', '北京', 80000, '北京奥运会主体育场，可容纳8万名观众', '010-12345678', 'contact@nstadium.com', 'active', NOW(), NOW()),
('上海梅赛德斯奔驰文化中心', '上海市浦东新区世博大道1200号', '上海', 18000, '多功能演艺场馆，可举办各种大型演出', '021-87654321', 'info@mercedes-benz-arena.com', 'active', NOW(), NOW()),
('广州体育馆', '广州市白云区白云大道南783号', '广州', 12000, '大型综合性体育馆', '020-12345678', 'contact@guangzhou-stadium.com', 'active', NOW(), NOW());

-- 插入示例演唱会数据
INSERT INTO concerts (title, artist, description, venue_id, start_time, end_time, price, status, image_url, created_at, updated_at) VALUES 
('周杰伦2024世界巡回演唱会', '周杰伦', '华语乐坛天王周杰伦2024年世界巡回演唱会，带来经典歌曲和新专辑作品', 1, '2024-06-15 19:30:00', '2024-06-15 22:00:00', 580.00, 'upcoming', 'https://example.com/images/jay.jpg', NOW(), NOW()),
('林俊杰《JJ20》世界巡回演唱会', '林俊杰', 'JJ林俊杰出道20周年纪念演唱会，回顾20年音乐历程', 2, '2024-07-20 19:30:00', '2024-07-20 22:30:00', 680.00, 'upcoming', 'https://example.com/images/jj.jpg', NOW(), NOW()),
('邓紫棋《Queen of Hearts》演唱会', '邓紫棋', 'G.E.M.邓紫棋Queen of Hearts世界巡回演唱会', 3, '2024-08-10 19:30:00', '2024-08-10 22:00:00', 480.00, 'upcoming', 'https://example.com/images/gem.jpg', NOW(), NOW());

-- 为第一个演唱会创建座位数据 (示例)
INSERT INTO seats (concert_id, section, row, number, price, status, created_at, updated_at) VALUES 
-- VIP区域
(1, 'VIP', 'A', '1', 1280.00, 'available', NOW(), NOW()),
(1, 'VIP', 'A', '2', 1280.00, 'available', NOW(), NOW()),
(1, 'VIP', 'A', '3', 1280.00, 'available', NOW(), NOW()),
(1, 'VIP', 'B', '1', 1280.00, 'available', NOW(), NOW()),
(1, 'VIP', 'B', '2', 1280.00, 'available', NOW(), NOW()),
-- 内场区域
(1, '内场', 'C', '1', 880.00, 'available', NOW(), NOW()),
(1, '内场', 'C', '2', 880.00, 'available', NOW(), NOW()),
(1, '内场', 'C', '3', 880.00, 'available', NOW(), NOW()),
(1, '内场', 'D', '1', 880.00, 'available', NOW(), NOW()),
(1, '内场', 'D', '2', 880.00, 'available', NOW(), NOW()),
-- 看台区域
(1, '看台', 'E', '1', 580.00, 'available', NOW(), NOW()),
(1, '看台', 'E', '2', 580.00, 'available', NOW(), NOW()),
(1, '看台', 'E', '3', 580.00, 'available', NOW(), NOW()),
(1, '看台', 'F', '1', 580.00, 'available', NOW(), NOW()),
(1, '看台', 'F', '2', 580.00, 'available', NOW(), NOW());
