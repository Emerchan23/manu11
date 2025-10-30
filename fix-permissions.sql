-- Criar usuário com permissões para qualquer IP
CREATE USER IF NOT EXISTS 'maintenance_user'@'%' IDENTIFIED BY 'manu_db_2024!';
GRANT ALL PRIVILEGES ON hospital_maintenance.* TO 'maintenance_user'@'%';

-- Dar permissões específicas para o IP problemático
CREATE USER IF NOT EXISTS 'maintenance_user'@'192.168.100.1' IDENTIFIED BY 'manu_db_2024!';
GRANT ALL PRIVILEGES ON hospital_maintenance.* TO 'maintenance_user'@'192.168.100.1';

-- Atualizar privilégios
FLUSH PRIVILEGES;

-- Mostrar usuários criados
SELECT User, Host FROM mysql.user WHERE User='maintenance_user';