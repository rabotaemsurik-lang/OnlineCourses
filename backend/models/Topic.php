<?php
namespace models;

use core\Database;
use PDO;

class Topic {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }

    public function getAll() {
        $stmt = $this->db->prepare("SELECT id, branch, title, is_pro FROM topics ORDER BY branch, id");
        $stmt->execute();
        $results = $stmt->fetchAll();
        
        $branches = [
            'php' => [],
            'laravel' => [],
            'symfony' => []
        ];
        
        foreach ($results as $row) {
            $branches[$row['branch']][] = [
                'id' => $row['id'],
                'title' => $row['title'],
                'is_pro' => (bool)$row['is_pro']
            ];
        }
        
        return $branches;
    }

    public function getById($id) {
        $stmt = $this->db->prepare("SELECT * FROM topics WHERE id = :id");
        $stmt->execute(['id' => $id]);
        return $stmt->fetch();
    }
}
