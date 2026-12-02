<?php
// ══════════════════════════════════════════════════════════
//  LCGG — Unified API (api.php)
//  Handles: CMS Articles | Team Auth | Timesheets | Expenses | Clients
// ══════════════════════════════════════════════════════════

require_once __DIR__ . '/includes/config.php';
require_once __DIR__ . '/includes/functions.php';

cors_headers();
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'POST' && !empty($_POST['_method'])) {
    $method = strtoupper($_POST['_method']);
}

$requestPath = trim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/');
$routePath = preg_replace('#^.*?api\.php/?#', '', $requestPath);
$segments = array_values(array_filter(explode('/', $routePath)));

$r0 = $segments[0] ?? '';
$r1 = $segments[1] ?? '';
$r2 = $segments[2] ?? '';
$r3 = $segments[3] ?? '';

try {

    // ── ADMIN AUTH ─────────────────────────────────────────────────────────────
    if ($r0 === 'login'           && $method === 'POST') {
        handle_admin_login();
    }
    if ($r0 === 'logout'          && $method === 'POST') {
        handle_admin_logout();
    }
    if ($r0 === 'me'              && $method === 'GET') {
        handle_admin_me();
    }
    if ($r0 === 'change-password' && $method === 'POST') {
        handle_change_pw();
    }

    // ── PUBLIC ARTICLES ────────────────────────────────────────────────────────
    if ($r0 === 'articles' && !$r1 && $method === 'GET') {
        handle_pub_list();
    }
    if ($r0 === 'articles' && $r1  && $r2 !== 'download') {
        handle_pub_article($r1);
    }
    if ($r0 === 'articles' && $r1  && $r2 === 'download') {
        handle_download($r1);
    }

    // ── ADMIN — ARTICLES ───────────────────────────────────────────────────────
    if ($r0 === 'admin' && $r1 === 'articles' && !$r2 && $method === 'GET') {
        require_admin();
        handle_admin_art_list();
    }
    if ($r0 === 'admin' && $r1 === 'articles' && !$r2 && $method === 'POST') {
        require_admin();
        handle_admin_art_create();
    }
    if ($r0 === 'admin' && $r1 === 'articles' && $r2 && $r3 !== 'toggle' && in_array($method, ['PUT', 'POST'])) {
        require_admin();
        handle_admin_art_update($r2);
    }
    if ($r0 === 'admin' && $r1 === 'articles' && $r2 && $method === 'DELETE') {
        require_admin();
        handle_admin_art_delete($r2);
    }
    if ($r0 === 'admin' && $r1 === 'articles' && $r2 && $r3 === 'toggle') {
        require_admin();
        handle_admin_art_toggle($r2);
    }

    // ── ADMIN — STATS ──────────────────────────────────────────────────────────
    if ($r0 === 'admin' && $r1 === 'stats' && $method === 'GET') {
        require_admin();
        handle_admin_stats();
    }

    // ── ADMIN — TEAM MANAGEMENT ────────────────────────────────────────────────
    if ($r0 === 'admin' && $r1 === 'team' && !$r2 && $method === 'GET') {
        require_admin();
        handle_admin_team_list();
    }
    if ($r0 === 'admin' && $r1 === 'team' && !$r2 && $method === 'POST') {
        require_admin();
        handle_admin_team_create();
    }
    if ($r0 === 'admin' && $r1 === 'team' && $r2 && $method === 'PUT') {
        require_admin();
        handle_admin_team_update($r2);
    }
    if ($r0 === 'admin' && $r1 === 'team' && $r2 && $method === 'DELETE') {
        require_admin();
        handle_admin_team_delete($r2);
    }
    if ($r0 === 'admin' && $r1 === 'team' && $r2 && $r3 === 'reset-pw') {
        require_admin();
        handle_admin_team_reset_pw($r2);
    }
    if ($r0 === 'admin' && $r1 === 'team' && $r2 && $r3 === 'toggle') {
        require_admin();
        handle_admin_team_toggle($r2);
    }

    // ── ADMIN — CLIENTS ────────────────────────────────────────────────────────
    if ($r0 === 'admin' && $r1 === 'clients' && !$r2 && $method === 'GET') {
        require_admin();
        handle_clients_list();
    }
    if ($r0 === 'admin' && $r1 === 'clients' && !$r2 && $method === 'POST') {
        require_admin();
        handle_client_create();
    }
    if ($r0 === 'admin' && $r1 === 'clients' && $r2 && in_array($method, ['PUT', 'POST'])) {
        require_admin();
        handle_client_update($r2);
    }
    if ($r0 === 'admin' && $r1 === 'clients' && $r2 && $method === 'DELETE') {
        require_admin();
        handle_client_delete($r2);
    }

    // ── ADMIN — ALL TIMESHEETS (read + approve) ────────────────────────────────
    if ($r0 === 'admin' && $r1 === 'timesheets' && $method === 'GET') {
        require_admin();
        handle_admin_ts_list();
    }
    if ($r0 === 'admin' && $r1 === 'timesheets' && $r2 && $method === 'DELETE') {
        require_admin();
        handle_admin_ts_delete($r2);
    }

    // ── ADMIN — ALL EXPENSES (read + approve) ─────────────────────────────────
    if ($r0 === 'admin' && $r1 === 'expenses' && $method === 'GET') {
        require_admin();
        handle_admin_exp_list();
    }
    if ($r0 === 'admin' && $r1 === 'expenses' && $r2 && $r3 === 'approve') {
        require_admin();
        handle_admin_exp_approve($r2,'approved');
    }
    if ($r0 === 'admin' && $r1 === 'expenses' && $r2 && $r3 === 'reject') {
        require_admin();
        handle_admin_exp_approve($r2,'rejected');
    }
    if ($r0 === 'admin' && $r1 === 'expenses' && $r2 && $method === 'DELETE') {
        require_admin();
        handle_admin_exp_delete($r2);
    }

    // ── ADMIN — EXPORT CSV ────────────────────────────────────────────────────
    if ($r0 === 'admin' && $r1 === 'export' && $r2 === 'timesheets') {
        require_admin();
        handle_export_ts();
    }
    if ($r0 === 'admin' && $r1 === 'export' && $r2 === 'expenses') {
        require_admin();
        handle_export_exp();
    }

    // ── TEAM AUTH ──────────────────────────────────────────────────────────────
    if ($r0 === 'team' && $r1 === 'login'   && $method === 'POST') {
        handle_team_login();
    }
    if ($r0 === 'team' && $r1 === 'logout'  && $method === 'POST') {
        handle_team_logout();
    }
    if ($r0 === 'team' && $r1 === 'me'      && $method === 'GET') {
        handle_team_me();
    }
    if ($r0 === 'team' && $r1 === 'change-password' && $method === 'POST') {
        handle_team_change_pw();
    }

    // ── TEAM — CLIENTS (read-only for team) ───────────────────────────────────
    if ($r0 === 'team' && $r1 === 'clients' && $method === 'GET') {
        require_team();
        handle_clients_list();
    }

    // ── TEAM — TIMESHEETS ──────────────────────────────────────────────────────
    if ($r0 === 'team' && $r1 === 'timesheets' && !$r2 && $method === 'GET') {
        $m=require_team();
        handle_team_ts_list($m['id']);
    }
    if ($r0 === 'team' && $r1 === 'timesheets' && !$r2 && $method === 'POST') {
        $m=require_team();
        handle_team_ts_create($m['id']);
    }
    if ($r0 === 'team' && $r1 === 'timesheets' && $r2 && in_array($method, ['PUT', 'POST'])) {
        $m=require_team();
        handle_team_ts_update($r2,$m['id']);
    }
    if ($r0 === 'team' && $r1 === 'timesheets' && $r2 && $method === 'DELETE') {
        $m=require_team();
        handle_team_ts_delete($r2,$m['id']);
    }

    // ── TEAM — EXPENSES ────────────────────────────────────────────────────────
    if ($r0 === 'team' && $r1 === 'expenses' && !$r2 && $method === 'GET') {
        $m=require_team();
        handle_team_exp_list($m['id']);
    }
    if ($r0 === 'team' && $r1 === 'expenses' && !$r2 && $method === 'POST') {
        $m=require_team();
        handle_team_exp_create($m['id']);
    }
    if ($r0 === 'team' && $r1 === 'expenses' && $r2 && in_array($method, ['PUT', 'POST'])) {
        $m=require_team();
        handle_team_exp_update($r2,$m['id']);
    }
    if ($r0 === 'team' && $r1 === 'expenses' && $r2 && $method === 'DELETE') {
        $m=require_team();
        handle_team_exp_delete($r2,$m['id']);
    }

    json_error('Not found', 404);

} catch (PDOException $exception) {
    json_error('Database error: ' . $exception->getMessage(), 500);
} catch (Exception $exception) {
    json_error($exception->getMessage(), 500);
}

// ══════════════════════════════════════════════════════════
//  ADMIN AUTH
// ══════════════════════════════════════════════════════════
function handle_admin_login(): void {
    $b = json_body();
    $username = trim($b['username'] ?? '');
    $password = trim($b['password'] ?? '');

    if ($username === '' || $password === '') {
        json_error('Username and password required');
    }

    $admin = db()
        ->prepare('SELECT * FROM lcgg_admins WHERE username = ?')
        ->then_fetch([$username]);

    if (!$admin || $admin['pw_hash'] !== hash_pw($password)) {
        json_error('Invalid credentials', 401);
    }

    $session = create_session('lcgg_sessions', 'admin_id', $admin['id'], TOKEN_TTL);
    json_out([
        'token' => $session['token'],
        'username' => $admin['username'],
        'expires_at' => $session['expires_at'],
    ]);
}
function handle_admin_logout(): void {
    $tok=get_token();
    db()->prepare("DELETE FROM lcgg_sessions WHERE token=?")->execute([$tok]);
    json_out(['message'=>'Logged out']);
}
function handle_admin_me(): void {
    $a=require_admin();
    $row=db()->prepare("SELECT id,username,created_at FROM lcgg_admins WHERE id=?")->then_fetch([$a['id']]);
    json_out($row);
}
function handle_change_pw(): void {
    $admin = require_admin();
    $body = json_body();
    $currentPassword = trim($body['current'] ?? '');
    $newPassword = trim($body['new_password'] ?? '');

    if ($currentPassword === '' || $newPassword === '') {
        json_error('Both fields required');
    }
    if (strlen($newPassword) < 8) {
        json_error('Minimum 8 characters');
    }

    $row = db()
        ->prepare('SELECT pw_hash FROM lcgg_admins WHERE id = ?')
        ->then_fetch([$admin['id']]);

    if ($row['pw_hash'] !== hash_pw($currentPassword)) {
        json_error('Current password incorrect', 401);
    }

    db()->prepare('UPDATE lcgg_admins SET pw_hash = ? WHERE id = ?')
        ->execute([hash_pw($newPassword), $admin['id']]);
    db()->prepare('DELETE FROM lcgg_sessions WHERE admin_id = ?')
        ->execute([$admin['id']]);

    json_out(['message' => 'Password changed. Please log in again.']);
}
function handle_admin_stats(): void {
    $d=db();
    $total    =$d->query("SELECT COUNT(*) FROM lcgg_articles")->fetchColumn();
    $pub      =$d->query("SELECT COUNT(*) FROM lcgg_articles WHERE published=1")->fetchColumn();
    $cats     =$d->query("SELECT category,COUNT(*) as c FROM lcgg_articles GROUP BY category")->fetchAll();
    $recent   =$d->query("SELECT * FROM lcgg_articles ORDER BY created_at DESC LIMIT 5")->fetchAll();
    $team_cnt =$d->query("SELECT COUNT(*) FROM lcgg_team WHERE active=1")->fetchColumn();
    $ts_today =$d->query("SELECT COALESCE(SUM(hours),0) FROM lcgg_timesheets WHERE work_date=CURDATE()")->fetchColumn();
    $ts_month =$d->query("SELECT COALESCE(SUM(hours),0) FROM lcgg_timesheets WHERE YEAR(work_date)=YEAR(CURDATE()) AND MONTH(work_date)=MONTH(CURDATE())")->fetchColumn();
    $exp_pend =$d->query("SELECT COUNT(*) FROM lcgg_expenses WHERE status='pending'")->fetchColumn();
    $exp_month=$d->query("SELECT COALESCE(SUM(amount),0) FROM lcgg_expenses WHERE YEAR(expense_date)=YEAR(CURDATE()) AND MONTH(expense_date)=MONTH(CURDATE())")->fetchColumn();
    json_out([
        'total'=>(int)$total,'published'=>(int)$pub,'draft'=>(int)$total-(int)$pub,
        'by_category'=>$cats,'recent'=>$recent,
        'team_active'=>(int)$team_cnt,
        'hours_today'=>round((float)$ts_today,2),
        'hours_month'=>round((float)$ts_month,2),
        'expenses_pending'=>(int)$exp_pend,
        'expenses_month'=>round((float)$exp_month,2),
    ]);
}

// ══════════════════════════════════════════════════════════
//  CMS — PUBLIC ARTICLES
// ══════════════════════════════════════════════════════════
function handle_pub_list(): void {
    $cat=($_GET['category']??''); $limit=min((int)($_GET['limit']??50),100); $off=(int)($_GET['offset']??0);
    $type=$_GET['type']??'';
    $sql="SELECT id,title,category,summary,publication_type,pub_date,file_name,file_type,file_size,published,created_at FROM lcgg_articles WHERE published=1";
    $p=[];
    if($cat){$sql.=" AND category=?";$p[]=$cat;}
    if(in_array($type,['built_in','recent_upload'],true)){$sql.=" AND publication_type=?";$p[]=$type;}
    $sql.=" ORDER BY created_at DESC LIMIT ? OFFSET ?"; $p[]=$limit; $p[]=$off;
    $st=db()->prepare($sql); $st->execute($p);
    json_out(['articles'=>$st->fetchAll(),'total'=>$st->rowCount()]);
}
function handle_pub_article(string $id): void {
    $row=db()->prepare("SELECT id,title,category,summary,publication_type,pub_date,file_name,file_type,file_size,published,created_at FROM lcgg_articles WHERE id=? AND published=1")->then_fetch([$id]);
    if(!$row) json_error('Not found',404);
    json_out($row);
}
function handle_download(string $id): void {
    header('Location: download.php?id='.urlencode($id)); exit;
}

// ══════════════════════════════════════════════════════════
//  ADMIN — ARTICLES
// ══════════════════════════════════════════════════════════
function handle_admin_art_list(): void {
    json_out(['articles'=>db()->query("SELECT * FROM lcgg_articles ORDER BY created_at DESC")->fetchAll()]);
}
function handle_admin_art_create(): void {
    [$title,$cat,$summ,$date,$pub]=req_post(['title','category','summary','pub_date'],['published'=>1]);
    $type=$_POST['publication_type']??'recent_upload';
    if(!in_array($type,['built_in','recent_upload'],true)) json_error('Invalid publication type');
    if(empty($_FILES['file']['name'])) json_error('A publication file is required');
    [$fn,$fp,$fs,$ft]=[null,null,0,null];
    [$fn,$fp,$fs,$ft]=save_upload($_FILES['file']);
    $id=uuid4();
    db()->prepare("INSERT INTO lcgg_articles (id,title,category,summary,publication_type,pub_date,file_name,file_path,file_size,file_type,published) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
        ->execute([$id,$title,$cat,$summ,$type,$date,$fn,$fp,$fs,$ft,$pub]);
    json_out(db()->prepare("SELECT * FROM lcgg_articles WHERE id=?")->then_fetch([$id]),201);
}
function handle_admin_art_update(string $id): void {
    $ex=db()->prepare("SELECT * FROM lcgg_articles WHERE id=?")->then_fetch([$id]);
    if(!$ex) json_error('Not found',404);
    $title=$_POST['title']??$ex['title']; $cat=$_POST['category']??$ex['category'];
    $summ=$_POST['summary']??$ex['summary']; $date=$_POST['pub_date']??$ex['pub_date'];
    $type=$_POST['publication_type']??$ex['publication_type'];
    if(!in_array($type,['built_in','recent_upload'],true)) json_error('Invalid publication type');
    $pub=isset($_POST['published'])?(int)$_POST['published']:$ex['published'];
    [$fn,$fp,$fs,$ft]=[$ex['file_name'],$ex['file_path'],$ex['file_size'],$ex['file_type']];
    if(!empty($_FILES['file']['name'])){
        if($ex['file_path']){$old=UPLOAD_DIR.'/'.$ex['file_path'];if(file_exists($old))@unlink($old);}
        [$fn,$fp,$fs,$ft]=save_upload($_FILES['file']);
    }
    db()->prepare("UPDATE lcgg_articles SET title=?,category=?,summary=?,publication_type=?,pub_date=?,file_name=?,file_path=?,file_size=?,file_type=?,published=?,updated_at=NOW() WHERE id=?")
        ->execute([$title,$cat,$summ,$type,$date,$fn,$fp,$fs,$ft,$pub,$id]);
    json_out(db()->prepare("SELECT * FROM lcgg_articles WHERE id=?")->then_fetch([$id]));
}
function handle_admin_art_delete(string $id): void {
    $row=db()->prepare("SELECT * FROM lcgg_articles WHERE id=?")->then_fetch([$id]);
    if(!$row) json_error('Not found',404);
    if($row['file_path']){$p=UPLOAD_DIR.'/'.$row['file_path'];if(file_exists($p))@unlink($p);}
    db()->prepare("DELETE FROM lcgg_articles WHERE id=?")->execute([$id]);
    json_out(['message'=>'Deleted']);
}
function handle_admin_art_toggle(string $id): void {
    $row=db()->prepare("SELECT published FROM lcgg_articles WHERE id=?")->then_fetch([$id]);
    if(!$row) json_error('Not found',404);
    $new=$row['published']?0:1;
    db()->prepare("UPDATE lcgg_articles SET published=? WHERE id=?")->execute([$new,$id]);
    json_out(['published'=>$new]);
}

// ══════════════════════════════════════════════════════════
//  ADMIN — TEAM MANAGEMENT
// ══════════════════════════════════════════════════════════
function handle_admin_team_list(): void {
    $rows=db()->query("SELECT id,name,email,designation,active,created_at FROM lcgg_team ORDER BY name")->fetchAll();
    json_out(['team'=>$rows]);
}
function handle_admin_team_create(): void {
    $b=json_body();
    [$name,$email,$desig,$pw]=[trim($b['name']??''),trim($b['email']??''),trim($b['designation']??''),trim($b['password']??'')];
    if(!$name||!$email||!$pw) json_error('name, email and password required');
    if(strlen($pw)<6) json_error('Password must be at least 6 characters');
    $check=db()->prepare("SELECT id FROM lcgg_team WHERE email=?")->then_fetch([$email]);
    if($check) json_error('A team member with this email already exists');
    $id=uuid4();
    db()->prepare("INSERT INTO lcgg_team (id,name,email,designation,pw_hash) VALUES (?,?,?,?,?)")
        ->execute([$id,$name,$email,$desig,hash_team_pw($pw)]);
    json_out(['id'=>$id,'name'=>$name,'email'=>$email,'designation'=>$desig,'active'=>1],201);
}
function handle_admin_team_update(string $id): void {
    $b=json_body();
    $ex=db()->prepare("SELECT * FROM lcgg_team WHERE id=?")->then_fetch([$id]);
    if(!$ex) json_error('Not found',404);
    $name=trim($b['name']??$ex['name']); $email=trim($b['email']??$ex['email']); $desig=trim($b['designation']??$ex['designation']??'');
    db()->prepare("UPDATE lcgg_team SET name=?,email=?,designation=? WHERE id=?")->execute([$name,$email,$desig,$id]);
    json_out(['message'=>'Updated']);
}
function handle_admin_team_delete(string $id): void {
    db()->prepare("DELETE FROM lcgg_team WHERE id=?")->execute([$id]);
    db()->prepare("DELETE FROM lcgg_team_sessions WHERE member_id=?")->execute([$id]);
    json_out(['message'=>'Deleted']);
}
function handle_admin_team_toggle(string $id): void {
    $row=db()->prepare("SELECT active FROM lcgg_team WHERE id=?")->then_fetch([$id]);
    if(!$row) json_error('Not found',404);
    $new=$row['active']?0:1;
    db()->prepare("UPDATE lcgg_team SET active=? WHERE id=?")->execute([$new,$id]);
    if(!$new) db()->prepare("DELETE FROM lcgg_team_sessions WHERE member_id=?")->execute([$id]);
    json_out(['active'=>$new]);
}
function handle_admin_team_reset_pw(string $id): void {
    $b=json_body(); $pw=trim($b['password']??'');
    if(strlen($pw)<6) json_error('Password must be at least 6 characters');
    db()->prepare("UPDATE lcgg_team SET pw_hash=? WHERE id=?")->execute([hash_team_pw($pw),$id]);
    db()->prepare("DELETE FROM lcgg_team_sessions WHERE member_id=?")->execute([$id]);
    json_out(['message'=>'Password reset successfully']);
}

// ══════════════════════════════════════════════════════════
//  CLIENTS
// ══════════════════════════════════════════════════════════
function handle_clients_list(): void {
    $rows=db()->query("SELECT * FROM lcgg_clients WHERE active=1 ORDER BY name")->fetchAll();
    json_out(['clients'=>$rows]);
}
function handle_client_create(): void {
    $b=json_body(); $name=trim($b['name']??'');
    if(!$name) json_error('Client name required');
    $id=uuid4();
    db()->prepare("INSERT INTO lcgg_clients (id,name,matter,gstin,contact) VALUES (?,?,?,?,?)")
        ->execute([$id,$name,trim($b['matter']??''),trim($b['gstin']??''),trim($b['contact']??'')]);
    json_out(['id'=>$id,'name'=>$name],201);
}
function handle_client_update(string $id): void {
    $b=json_body();
    $ex=db()->prepare("SELECT * FROM lcgg_clients WHERE id=?")->then_fetch([$id]);
    if(!$ex) json_error('Not found',404);
    db()->prepare("UPDATE lcgg_clients SET name=?,matter=?,gstin=?,contact=? WHERE id=?")
        ->execute([trim($b['name']??$ex['name']),trim($b['matter']??$ex['matter']??''),trim($b['gstin']??$ex['gstin']??''),trim($b['contact']??$ex['contact']??''),$id]);
    json_out(['message'=>'Updated']);
}
function handle_client_delete(string $id): void {
    db()->prepare("UPDATE lcgg_clients SET active=0 WHERE id=?")->execute([$id]);
    json_out(['message'=>'Deactivated']);
}

// ══════════════════════════════════════════════════════════
//  ADMIN — ALL TIMESHEETS
// ══════════════════════════════════════════════════════════
function handle_admin_ts_list(): void {
    $where=[]; $params=[];
    if(!empty($_GET['member_id'])){$where[]="t.member_id=?";$params[]=$_GET['member_id'];}
    if(!empty($_GET['client_id'])){$where[]="t.client_id=?";$params[]=$_GET['client_id'];}
    if(!empty($_GET['from'])){$where[]="t.work_date>=?";$params[]=$_GET['from'];}
    if(!empty($_GET['to'])){$where[]="t.work_date<=?";$params[]=$_GET['to'];}
    $w=$where?'WHERE '.implode(' AND ',$where):'';
    $sql="SELECT t.*,m.name AS member_name,m.designation FROM lcgg_timesheets t LEFT JOIN lcgg_team m ON m.id=t.member_id $w ORDER BY t.work_date DESC,t.created_at DESC LIMIT 500";
    $st=db()->prepare($sql); $st->execute($params);
    $rows=$st->fetchAll();
    $total_hours=array_sum(array_column($rows,'hours'));
    json_out(['timesheets'=>$rows,'total_hours'=>round($total_hours,2)]);
}
function handle_admin_ts_delete(string $id): void {
    db()->prepare("DELETE FROM lcgg_timesheets WHERE id=?")->execute([$id]);
    json_out(['message'=>'Deleted']);
}

// ══════════════════════════════════════════════════════════
//  ADMIN — ALL EXPENSES
// ══════════════════════════════════════════════════════════
function handle_admin_exp_list(): void {
    $where=[]; $params=[];
    if(!empty($_GET['member_id'])){$where[]="e.member_id=?";$params[]=$_GET['member_id'];}
    if(!empty($_GET['status'])){$where[]="e.status=?";$params[]=$_GET['status'];}
    if(!empty($_GET['from'])){$where[]="e.expense_date>=?";$params[]=$_GET['from'];}
    if(!empty($_GET['to'])){$where[]="e.expense_date<=?";$params[]=$_GET['to'];}
    $w=$where?'WHERE '.implode(' AND ',$where):'';
    $sql="SELECT e.*,m.name AS member_name FROM lcgg_expenses e LEFT JOIN lcgg_team m ON m.id=e.member_id $w ORDER BY e.expense_date DESC,e.created_at DESC LIMIT 500";
    $st=db()->prepare($sql); $st->execute($params);
    $rows=$st->fetchAll();
    $total=array_sum(array_column($rows,'amount'));
    json_out(['expenses'=>$rows,'total_amount'=>round($total,2)]);
}
function handle_admin_exp_approve(string $id, string $status): void {
    $b=json_body(); $note=trim($b['note']??'');
    db()->prepare("UPDATE lcgg_expenses SET status=?,admin_note=?,updated_at=NOW() WHERE id=?")->execute([$status,$note,$id]);
    json_out(['status'=>$status]);
}
function handle_admin_exp_delete(string $id): void {
    $row=db()->prepare("SELECT receipt_path FROM lcgg_expenses WHERE id=?")->then_fetch([$id]);
    if($row&&$row['receipt_path']){$p=UPLOAD_DIR.'/'.$row['receipt_path'];if(file_exists($p))@unlink($p);}
    db()->prepare("DELETE FROM lcgg_expenses WHERE id=?")->execute([$id]);
    json_out(['message'=>'Deleted']);
}

// ══════════════════════════════════════════════════════════
//  CSV EXPORT
// ══════════════════════════════════════════════════════════
function handle_export_ts(): void {
    require_admin();
    $rows=db()->query("SELECT t.work_date,m.name AS member,t.client_name,t.work_type,t.hours,t.is_billable,t.description,t.created_at FROM lcgg_timesheets t LEFT JOIN lcgg_team m ON m.id=t.member_id ORDER BY t.work_date DESC")->fetchAll();
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="timesheets-'.date('Y-m-d').'.csv"');
    $f=fopen('php://output','w');
    fputcsv($f,['Date','Team Member','Client / Matter','Work Type','Hours','Billable','Description','Submitted At']);
    foreach($rows as $r) fputcsv($f,[$r['work_date'],$r['member'],$r['client_name'],$r['work_type'],$r['hours'],$r['is_billable']?'Yes':'No',$r['description'],$r['created_at']]);
    fclose($f); exit;
}
function handle_export_exp(): void {
    require_admin();
    $rows=db()->query("SELECT e.expense_date,m.name AS member,e.client_name,e.category,e.amount,e.currency,e.is_billable,e.status,e.description,e.admin_note,e.created_at FROM lcgg_expenses e LEFT JOIN lcgg_team m ON m.id=e.member_id ORDER BY e.expense_date DESC")->fetchAll();
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="expenses-'.date('Y-m-d').'.csv"');
    $f=fopen('php://output','w');
    fputcsv($f,['Date','Team Member','Client / Matter','Category','Amount','Currency','Billable','Status','Description','Admin Note','Submitted At']);
    foreach($rows as $r) fputcsv($f,[$r['expense_date'],$r['member'],$r['client_name'],$r['category'],$r['amount'],$r['currency'],$r['is_billable']?'Yes':'No',$r['status'],$r['description'],$r['admin_note'],$r['created_at']]);
    fclose($f); exit;
}

// ══════════════════════════════════════════════════════════
//  TEAM AUTH
// ══════════════════════════════════════════════════════════
function handle_team_login(): void {
    $b=json_body(); [$email,$pass]=[trim($b['email']??''),trim($b['password']??'')];
    if(!$email||!$pass) json_error('Email and password required');
    $row=db()->prepare("SELECT * FROM lcgg_team WHERE email=? AND active=1")->then_fetch([$email]);
    if(!$row||$row['pw_hash']!==hash_team_pw($pass)) json_error('Invalid credentials or account inactive',401);
    $tok=create_session('lcgg_team_sessions','member_id',$row['id'],TEAM_TOKEN_TTL);
    json_out(['token'=>$tok['token'],'member'=>['id'=>$row['id'],'name'=>$row['name'],'email'=>$row['email'],'designation'=>$row['designation']]]);
}
function handle_team_logout(): void {
    $tok=get_token();
    db()->prepare("DELETE FROM lcgg_team_sessions WHERE token=?")->execute([$tok]);
    json_out(['message'=>'Logged out']);
}
function handle_team_me(): void {
    $m=require_team();
    json_out(['id'=>$m['id'],'name'=>$m['name'],'email'=>$m['email'],'designation'=>$m['designation']]);
}
function handle_team_change_pw(): void {
    $m=require_team(); $b=json_body();
    [$cur,$nw]=[trim($b['current']??''),trim($b['new_password']??'')];
    if(!$cur||!$nw) json_error('Both fields required');
    if(strlen($nw)<6) json_error('Minimum 6 characters');
    $row=db()->prepare("SELECT pw_hash FROM lcgg_team WHERE id=?")->then_fetch([$m['id']]);
    if($row['pw_hash']!==hash_team_pw($cur)) json_error('Current password incorrect',401);
    db()->prepare("UPDATE lcgg_team SET pw_hash=? WHERE id=?")->execute([hash_team_pw($nw),$m['id']]);
    db()->prepare("DELETE FROM lcgg_team_sessions WHERE member_id=?")->execute([$m['id']]);
    json_out(['message'=>'Password changed. Please log in again.']);
}

// ══════════════════════════════════════════════════════════
//  TEAM — TIMESHEETS
// ══════════════════════════════════════════════════════════
function handle_team_ts_list(string $mid): void {
    $from=$_GET['from']??date('Y-m-01'); $to=$_GET['to']??date('Y-m-t');
    $st=db()->prepare("SELECT * FROM lcgg_timesheets WHERE member_id=? AND work_date BETWEEN ? AND ? ORDER BY work_date DESC,created_at DESC");
    $st->execute([$mid,$from,$to]);
    $rows=$st->fetchAll();
    json_out(['timesheets'=>$rows,'total_hours'=>round(array_sum(array_column($rows,'hours')),2),'from'=>$from,'to'=>$to]);
}
function handle_team_ts_create(string $mid): void {
    $b=json_body();
    $client_name=trim($b['client_name']??''); $date=trim($b['work_date']??'');
    $hours=(float)($b['hours']??0); $wtype=trim($b['work_type']??'');
    if(!$client_name||!$date||!$wtype||$hours<=0) json_error('client_name, work_date, work_type and hours are required');
    if($hours>24) json_error('Hours cannot exceed 24 per entry');
    $id=uuid4();
    db()->prepare("INSERT INTO lcgg_timesheets (id,member_id,client_id,client_name,work_date,hours,work_type,description,is_billable) VALUES (?,?,?,?,?,?,?,?,?)")
        ->execute([$id,$mid,trim($b['client_id']??'')?:null,$client_name,$date,$hours,$wtype,trim($b['description']??''),(int)($b['is_billable']??1)]);
    json_out(db()->prepare("SELECT * FROM lcgg_timesheets WHERE id=?")->then_fetch([$id]),201);
}
function handle_team_ts_update(string $id, string $mid): void {
    $ex=db()->prepare("SELECT * FROM lcgg_timesheets WHERE id=? AND member_id=?")->then_fetch([$id,$mid]);
    if(!$ex) json_error('Not found or not yours',404);
    $b=json_body();
    $client_name=trim($b['client_name']??$ex['client_name']); $date=trim($b['work_date']??$ex['work_date']);
    $hours=(float)($b['hours']??$ex['hours']); $wtype=trim($b['work_type']??$ex['work_type']);
    db()->prepare("UPDATE lcgg_timesheets SET client_id=?,client_name=?,work_date=?,hours=?,work_type=?,description=?,is_billable=?,updated_at=NOW() WHERE id=?")
        ->execute([trim($b['client_id']??$ex['client_id']??'')?:null,$client_name,$date,$hours,$wtype,trim($b['description']??$ex['description']??''),(int)($b['is_billable']??$ex['is_billable']),$id]);
    json_out(db()->prepare("SELECT * FROM lcgg_timesheets WHERE id=?")->then_fetch([$id]));
}
function handle_team_ts_delete(string $id, string $mid): void {
    $ex=db()->prepare("SELECT id FROM lcgg_timesheets WHERE id=? AND member_id=?")->then_fetch([$id,$mid]);
    if(!$ex) json_error('Not found or not yours',404);
    db()->prepare("DELETE FROM lcgg_timesheets WHERE id=?")->execute([$id]);
    json_out(['message'=>'Deleted']);
}

// ══════════════════════════════════════════════════════════
//  TEAM — EXPENSES
// ══════════════════════════════════════════════════════════
function handle_team_exp_list(string $mid): void {
    $from=$_GET['from']??date('Y-m-01'); $to=$_GET['to']??date('Y-m-t');
    $st=db()->prepare("SELECT * FROM lcgg_expenses WHERE member_id=? AND expense_date BETWEEN ? AND ? ORDER BY expense_date DESC,created_at DESC");
    $st->execute([$mid,$from,$to]);
    $rows=$st->fetchAll();
    json_out(['expenses'=>$rows,'total_amount'=>round(array_sum(array_column($rows,'amount')),2),'from'=>$from,'to'=>$to]);
}
function handle_team_exp_create(string $mid): void {
    $client_name=trim($_POST['client_name']??''); $date=trim($_POST['expense_date']??'');
    $cat=trim($_POST['category']??''); $amount=(float)($_POST['amount']??0);
    if(!$client_name||!$date||!$cat||$amount<=0) json_error('client_name, expense_date, category and amount are required');
    $rp=$rn=null;
    if(!empty($_FILES['receipt']['name'])) {
        [$rn,$rp]=save_receipt($_FILES['receipt']);
    }
    $id=uuid4();
    db()->prepare("INSERT INTO lcgg_expenses (id,member_id,client_id,client_name,expense_date,category,description,amount,currency,is_billable,receipt_path,receipt_name) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
        ->execute([$id,$mid,trim($_POST['client_id']??'')?:null,$client_name,$date,$cat,trim($_POST['description']??''),$amount,trim($_POST['currency']??'INR'),(int)($_POST['is_billable']??1),$rp,$rn]);
    json_out(db()->prepare("SELECT * FROM lcgg_expenses WHERE id=?")->then_fetch([$id]),201);
}
function handle_team_exp_update(string $id, string $mid): void {
    $ex=db()->prepare("SELECT * FROM lcgg_expenses WHERE id=? AND member_id=?")->then_fetch([$id,$mid]);
    if(!$ex) json_error('Not found or not yours',404);
    if($ex['status']!=='pending') json_error('Cannot edit an approved or rejected expense');
    $client_name=trim($_POST['client_name']??$ex['client_name']); $date=trim($_POST['expense_date']??$ex['expense_date']);
    $cat=trim($_POST['category']??$ex['category']); $amount=(float)($_POST['amount']??$ex['amount']);
    [$rp,$rn]=[$ex['receipt_path'],$ex['receipt_name']];
    if(!empty($_FILES['receipt']['name'])){
        if($rp&&file_exists(UPLOAD_DIR.'/'.$rp))@unlink(UPLOAD_DIR.'/'.$rp);
        [$rn,$rp]=save_receipt($_FILES['receipt']);
    }
    db()->prepare("UPDATE lcgg_expenses SET client_id=?,client_name=?,expense_date=?,category=?,description=?,amount=?,currency=?,is_billable=?,receipt_path=?,receipt_name=?,updated_at=NOW() WHERE id=?")
        ->execute([trim($_POST['client_id']??$ex['client_id']??'')?:null,$client_name,$date,$cat,trim($_POST['description']??$ex['description']??''),$amount,trim($_POST['currency']??$ex['currency']??'INR'),(int)($_POST['is_billable']??$ex['is_billable']),$rp,$rn,$id]);
    json_out(db()->prepare("SELECT * FROM lcgg_expenses WHERE id=?")->then_fetch([$id]));
}
function handle_team_exp_delete(string $id, string $mid): void {
    $ex=db()->prepare("SELECT * FROM lcgg_expenses WHERE id=? AND member_id=?")->then_fetch([$id,$mid]);
    if(!$ex) json_error('Not found or not yours',404);
    if($ex['status']!=='pending') json_error('Cannot delete an approved or rejected expense');
    if($ex['receipt_path']){$p=UPLOAD_DIR.'/'.$ex['receipt_path'];if(file_exists($p))@unlink($p);}
    db()->prepare("DELETE FROM lcgg_expenses WHERE id=?")->execute([$id]);
    json_out(['message'=>'Deleted']);
}

// ══════════════════════════════════════════════════════════
//  SHARED REQUEST HELPERS
// ══════════════════════════════════════════════════════════
function hash_pw(string $password): string {
    return hash('sha256', AUTH_SALT . $password);
}

function hash_team_pw(string $password): string {
    return hash('sha256', TEAM_SALT . $password);
}

function json_body(): array {
    return json_decode(file_get_contents('php://input'), true) ?? [];
}

function req_post(array $required, array $defaults = []): array {
    $values = [];

    foreach ($required as $key) {
        if (empty($_POST[$key])) {
            json_error("$key is required");
        }
        $values[] = trim($_POST[$key]);
    }

    foreach ($defaults as $key => $default) {
        $values[] = (int) ($_POST[$key] ?? $default);
    }

    return $values;
}

function get_token(): string {
    return $_SERVER['HTTP_X_AUTH_TOKEN']
        ?? $_SERVER['HTTP_AUTHORIZATION']
        ?? ($_COOKIE['lcgg_token'] ?? '');
}

function require_admin(): array {
    $token = get_token();
    if ($token === '') {
        json_error('Unauthorised', 401);
    }

    $admin = db()
        ->prepare('SELECT a.id, a.username FROM lcgg_sessions s JOIN lcgg_admins a ON a.id = s.admin_id WHERE s.token = ? AND s.expires_at > NOW()')
        ->then_fetch([$token]);

    if (!$admin) {
        json_error('Session expired', 401);
    }

    return $admin;
}
function require_team(): array {
    $token = get_token();
    if ($token === '') {
        json_error('Unauthorised', 401);
    }

    $member = db()
        ->prepare('SELECT m.id, m.name, m.email, m.designation FROM lcgg_team_sessions s JOIN lcgg_team m ON m.id = s.member_id WHERE s.token = ? AND s.expires_at > NOW() AND m.active = 1')
        ->then_fetch([$token]);

    if (!$member) {
        json_error('Session expired or account inactive', 401);
    }

    return $member;
}

function create_session(string $tbl, string $col, string $uid, int $ttl): array {
    $token=bin2hex(random_bytes(32));
    $exp=date('Y-m-d H:i:s',time()+$ttl);
    db()->prepare("INSERT INTO $tbl (token,$col,expires_at) VALUES (?,?,?)")->execute([$token,$uid,$exp]);
    db()->exec("DELETE FROM $tbl WHERE expires_at<=NOW()");
    return ['token'=>$token,'expires_at'=>$exp];
}

function save_receipt(array $file): array {
    if($file['error']!==UPLOAD_ERR_OK) throw new Exception('Receipt upload error');
    $ext=strtolower(pathinfo($file['name'],PATHINFO_EXTENSION));
    $allowed=['pdf','jpg','jpeg','png','gif'];
    if(!in_array($ext,$allowed)) throw new Exception('Receipt must be PDF or image');
    if($file['size']>10*1024*1024) throw new Exception('Receipt too large — max 10MB');
    if(!is_dir(UPLOAD_DIR)) mkdir(UPLOAD_DIR,0755,true);
    $fname='rcpt_'.bin2hex(random_bytes(6)).'.'.$ext;
    if(!move_uploaded_file($file['tmp_name'],UPLOAD_DIR.'/'.$fname)) throw new Exception('Failed to save receipt');
    return [$file['name'],$fname];
}

