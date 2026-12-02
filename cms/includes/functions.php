<?php
// ══════════════════════════════════════════════════════════
//  LCGG — Core Functions & DB Helper
// ══════════════════════════════════════════════════════════

require_once __DIR__ . '/config.php';

// ── EXTENDED PDO with then_fetch ───────────────────────────
class LCGGStmt {
    public PDOStatement $s;
    public function __construct(PDOStatement $s){ $this->s=$s; }
    public function then_fetch(array $p=[]): ?array {
        $this->s->execute($p);
        $r=$this->s->fetch(); return $r?:null;
    }
    public function execute(array $p=[]): bool { return $this->s->execute($p); }
    public function fetchAll(int $m=PDO::FETCH_ASSOC): array { return $this->s->fetchAll($m); }
    public function fetchColumn(int $n=0): mixed { return $this->s->fetchColumn($n); }
    public function rowCount(): int { return $this->s->rowCount(); }
}

class LCGGPDO extends PDO {
    public function prepare(string $q, array $o=[]): LCGGStmt {
        return new LCGGStmt(parent::prepare($q,$o));
    }
}

function db(): LCGGPDO {
    static $pdo=null;
    if($pdo===null){
        $dsn='mysql:host='.DB_HOST.';dbname='.DB_NAME.';charset='.DB_CHARSET;
        $pdo=new LCGGPDO($dsn,DB_USER,DB_PASS,[
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    }
    return $pdo;
}

// ── UUID ───────────────────────────────────────────────────
function uuid4(): string {
    $d=random_bytes(16);
    $d[6]=chr(ord($d[6])&0x0f|0x40);
    $d[8]=chr(ord($d[8])&0x3f|0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s',str_split(bin2hex($d),4));
}

// ── JSON HELPERS ───────────────────────────────────────────
function cors_headers(): void {
    header('Access-Control-Allow-Origin: '.ALLOWED_ORIGIN);
    header('Access-Control-Allow-Headers: Content-Type, X-Auth-Token, Authorization');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Content-Type: application/json; charset=utf-8');
}
function json_out(mixed $data, int $code=200): void {
    http_response_code($code);
    echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
    exit;
}
function json_error(string $msg, int $code=400): void {
    http_response_code($code);
    echo json_encode(['error'=>$msg]);
    exit;
}

// ── FILE UPLOAD ────────────────────────────────────────────
function safe_filename(string $n): string {
    $ext=strtolower(pathinfo($n,PATHINFO_EXTENSION));
    $base=preg_replace('/[^a-zA-Z0-9_-]/','_',pathinfo($n,PATHINFO_FILENAME));
    return bin2hex(random_bytes(6)).'_'.substr($base,0,50).'.'.$ext;
}
function allowed_file(array $f): bool {
    $ext=strtolower(pathinfo($f['name'],PATHINFO_EXTENSION));
    return in_array($ext,ALLOWED_EXT)&&in_array($f['type'],ALLOWED_TYPES);
}
function save_upload(array $f): array {
    if($f['error']!==UPLOAD_ERR_OK) throw new Exception('Upload error');
    if($f['size']>MAX_MB*1024*1024) throw new Exception('File too large — max '.MAX_MB.'MB');
    if(!allowed_file($f)) throw new Exception('File type not allowed');
    if(!is_dir(UPLOAD_DIR)) mkdir(UPLOAD_DIR,0755,true);
    $fname=safe_filename($f['name']);
    if(!move_uploaded_file($f['tmp_name'],UPLOAD_DIR.'/'.$fname)) throw new Exception('Failed to save file');
    $mime=mime_content_type(UPLOAD_DIR.'/'.$fname)?:$f['type'];
    return [$f['name'],$fname,$f['size'],$mime];
}
