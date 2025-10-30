-- Criar usuário maintenance_user com permissões para qualquer IP
CREATE USER IF NOT EXISTS 'maintenance_user'@'%' IDENTIFIED BY 'manu_db_2024!';
GRANT ALL PRIVILEGES ON hospital_maintenance.* TO 'maintenance_user'@'%';

-- Criar usuário maintenance_user para localhost (compatibilidade)
CREATE USER IF NOT EXISTS 'maintenance_user'@'localhost' IDENTIFIED BY 'manu_db_2024!';
GRANT ALL PRIVILEGES ON hospital_maintenance.* TO 'maintenance_user'@'localhost';

-- Criar usuário maintenance_user para o IP específico problemático
CREATE USER IF NOT EXISTS 'maintenance_user'@'192.168.100.1' IDENTIFIED BY 'manu_db_2024!';
GRANT ALL PRIVILEGES ON hospital_maintenance.* TO 'maintenance_user'@'192.168.100.1';

-- Atualizar privilégios
FLUSH PRIVILEGES;