CREATE DATABASE IF NOT EXISTS php_course_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE php_course_db;

-- 1. Таблиця користувачів
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    is_pro TINYINT(1) DEFAULT 0,
    theme ENUM('light', 'dark') DEFAULT 'light',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Таблиця тем курсів
CREATE TABLE IF NOT EXISTS topics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    branch ENUM('php', 'laravel', 'symfony') NOT NULL,
    title VARCHAR(255) NOT NULL,
    is_pro TINYINT(1) DEFAULT 0,
    theory_content TEXT,
    code_example TEXT
);

-- 3. Таблиця прогресу (тести)
CREATE TABLE IF NOT EXISTS user_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    topic_id INT NOT NULL,
    theory_score INT DEFAULT 0,
    practice_score INT DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE,
    UNIQUE KEY user_topic (user_id, topic_id)
);

-- 4. Таблиця тестів
CREATE TABLE IF NOT EXISTS quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    topic_id INT NOT NULL,
    type ENUM('theory', 'practice') NOT NULL,
    question TEXT NOT NULL,
    options TEXT NOT NULL, -- JSON array
    correct_option INT NOT NULL,
    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
);

-- 5. Таблиця спроб проходження тестів (історія)
CREATE TABLE IF NOT EXISTS quiz_attempts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    topic_id INT NOT NULL,
    type ENUM('theory', 'practice') NOT NULL,
    score INT NOT NULL,
    correct_count INT NOT NULL,
    total_questions INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
);

-- НАПОВНЕННЯ ДАНИМИ
-- Дефолтний Адмін
INSERT INTO users (id, username, password, role, is_pro)
VALUES (1, 'admin', '$2y$10$kP/Dh.4sV8rKLbyw422o2emfJiMconXI4hmp3XN4iXysx4gSiBUOS', 'admin', 1)
ON DUPLICATE KEY UPDATE password = VALUES(password);

-- Очищення тем та тестів перед імпортом (з вимкненням перевірки зовнішніх ключів)
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE topics;
TRUNCATE TABLE quizzes;
SET FOREIGN_KEY_CHECKS = 1;

-- Теми PHP (3 з детальними конспектами)
INSERT INTO topics (id, branch, title, is_pro, theory_content, code_example) VALUES
(1, 'php', 'Базові конструкції мови РНР', 0, 
'PHP (Hypertext Preprocessor) — це широко використовувана мова сценаріїв загального призначення з відкритим вихідним кодом. Вона спеціально розроблена для веб-розробки і її код може впроваджуватися безпосередньо в HTML-код.

Основні елементи синтаксису:
1. Змінні в PHP починаються зі знаку $. Наприклад: $name = "PHP";
2. Типи даних:
   - Скалярні: boolean, integer, float, string
   - Змішані: array, object, callable
   - Спеціальні: resource, NULL
3. Оператори порівняння: == (рівність без перевірки типу) та === (ідентичність з перевіркою типу).
4. Умовні конструкції: if, else, elseif, switch, match (з PHP 8.0).
5. Цикли: for, while, do-while, foreach (спеціально для обходу масивів).

Сувора типізація (strict types) може бути увімкнена на початку файлу за допомогою інструкції declare(strict_types=1);. Це змушує PHP перевіряти відповідність типів аргументів функцій та значень, що повертаються.', 
'<?php
declare(strict_types=1);

// Робота зі змінними та умовами
$age = 20;

if ($age >= 18) {
    echo "Користувач повнолітній\n";
} else {
    echo "Користувач неповнолітній\n";
}

// Використання циклу foreach
$skills = ["PHP", "Laravel", "Symfony"];
foreach ($skills as $index => $skill) {
    echo "Skill #" . ($index + 1) . ": $skill\n";
}

// Сучасна конструкція match (PHP 8+)
$status = 200;
$message = match($status) {
    200, 201 => "Success",
    400 => "Bad Request",
    404 => "Not Found",
    default => "Unknown Status"
};
echo "Status message: $message\n";
?>'),

(2, 'php', 'Cookie. Session. Робота з файлами та каталогами', 0,
'Веб є протоколом без збереження стану (stateless). Для збереження даних між запитами використовуються Cookie та Session.

1. Cookie:
   - Зберігаються на стороні клієнта (в браузері).
   - Встановлюються сервером за допомогою заголовку Set-Cookie (функція setcookie() в PHP).
   - Мають обмеження по розміру (близько 4 Кб).
   - Небезпечні для зберігання конфіденційних даних, оскільки користувач може їх редагувати.

2. Session:
   - Зберігаються на стороні сервера.
   - Клієнту відправляється лише ідентифікатор сесії (зазвичай PHPSESSID у кукі).
   - Ініціюються функцією session_start().
   - Дані записуються в суперглобальний масив $_SESSION.

3. Робота з файлами:
   - Для читання файлів: file_get_contents(), fopen() + fread().
   - Для запису у файли: file_put_contents(), fopen() + fwrite().
   - Робота з файловою системою: file_exists(), is_dir(), mkdir(), unlink() (видалення файлу).',
'<?php
// Ініціалізація сесії
session_start();

// Встановлення Cookie на 1 годину
setcookie("user_lang", "uk", time() + 3600, "/");

// Збереження даних у сесію
$_SESSION["user_role"] = "student";

// Робота з файлами: запис та читання
$file = "log.txt";
$currentDate = date("Y-m-d H:i:s");
$content = "User logged in at $currentDate\n";

// Дозапис у файл (FILE_APPEND)
file_put_contents($file, $content, FILE_APPEND);

// Зчитування та виведення вмісту
if (file_exists($file)) {
    $fileData = file_get_contents($file);
    echo "Вміст файлу log.txt:\n" . htmlspecialchars($fileData);
}
?>'),

(3, 'php', 'ООП в РНР', 0,
'Об\'єктно-орієнтоване програмування (ООП) є основою сучасних фреймворків як Laravel та Symfony.

Основні принципи ООП:
1. Інкапсуляція — приховування внутрішніх деталей реалізації за допомогою модифікаторів доступу:
   - public: доступний звідусіль.
   - protected: доступний всередині класу та його спадкоємців.
   - private: доступний лише всередині самого класу.
2. Успадкування — можливість створювати нові класи на основі існуючих за допомогою ключового слова extends.
3. Поліморфізм — можливість використовувати один інтерфейс для різних типів об\'єктів.
4. Абстракція — виділення головних характеристик об\'єкта за допомогою абстрактних класів (abstract class) та інтерфейсів (interface).

Магічні методи:
Починаються з __. Найбільш вживані: __construct() (конструктор класу), __destruct(), __toString(), __call(), __get(), __set().',
'<?php
declare(strict_types=1);

interface Learnable {
    public function startLearning(): string;
}

// Абстрактний клас
abstract class Course implements Learnable {
    protected string $title;

    public function __construct(string $title) {
        $this->title = $title;
    }

    abstract public function getDuration(): int;
}

// Успадкування та реалізація інтерфейсу
class PHPCourse extends Course {
    private int $hours;

    public function __construct(string $title, int $hours) {
        parent::__construct($title);
        $this->hours = $hours;
    }

    public function getDuration(): int {
        return $this->hours;
    }

    public function startLearning(): string {
        return "Початок вивчення курсу \'{$this->title}\' тривалістю {$this->getDuration()} годин.";
    }
}

$course = new PHPCourse("PHP Pro Mastery", 45);
echo $course->startLearning();
?>'),

(4, 'php', 'MySQL та PDO у мові РНР', 0, NULL, NULL),
(5, 'php', 'Асинхронні запити на сервер та їх обробка', 0, NULL, NULL),
(6, 'php', 'Встановлення HTTP-статус кодів. Функції ob_start, ob_clean, ob_get_contents', 0, NULL, NULL);

-- Теми Laravel (3 з детальними конспектами)
INSERT INTO topics (id, branch, title, is_pro, theory_content, code_example) VALUES
(7, 'laravel', 'Laravel Routing', 0,
'Маршрутизація (Routing) в Laravel — це механізм, який перенаправляє HTTP-запити до відповідних контролерів або замикань (closures).

Основні файли маршрутів знаходяться в папці routes/:
- routes/web.php: для веб-інтерфейсу (з підтримкою сесій та CSRF-захисту).
- routes/api.php: для API (без стану, з префіксом /api/ та middleware api).

Методи маршрутизації:
- Route::get(), Route::post(), Route::put(), Route::delete(), Route::match(), Route::any().
- Параметри маршрутів: Route::get(\'/user/{id}\', ...) — обов\'язкові, та Route::get(\'/user/{name?}\', ...) — необов\'язкові.
- Іменовані маршрути: Route::get(\'/profile\', ...)->name(\'profile\'); дозволяють генерувати URL за назвою.
- Групування маршрутів: групування за префіксом, namespace, middleware або доменом.',
'<?php
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// Простий маршрут, що повертає Closure
Route::get(\'/welcome\', function () {
    return view(\'welcome\');
});

// Маршрут з параметром та викликом Контролера
Route::get(\'/user/{id}\', [UserController::class, \'show\'])
    ->where(\'id\', \'[0-9]+\') // Регулярний вираз для валідації параметра
    ->name(\'users.show\');

// Група маршрутів із загальним префіксом та middleware
Route::prefix(\'admin\')->middleware([\'auth\', \'admin\'])->group(function () {
    Route::get(\'/dashboard\', function () {
        return \'Admin Dashboard\';
    });
    Route::get(\'/users\', [UserController::class, \'index\']);
});
?>'),

(8, 'laravel', 'Controllers', 0,
'Контролери (Controllers) в Laravel відповідають за обробку запитів користувачів та організацію бізнес-логіки. Вони групують пов\'язану логіку обробки запитів в один клас.

Типи контролерів:
1. Базові контролери: наслідують App\Http\Controllers\Controller.
2. Single Action Controllers: контролери з єдиним методом __invoke(). Вони викликаються автоматично при зверненні до класу.
3. Resource Controllers: автоматично генерують маршрути для стандартних CRUD-операцій за допомогою Route::resource().

Запити та відповіді (Request & Response):
- Request ін\'єктується в методи контролера за допомогою dependency injection: public function store(Request $request).
- Response повертається з контролера. Це може бути рядок, JSON, об\'єкт класу RedirectResponse або шаблон Blade.',
'<?php
namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller {
    // Стандартний метод для списку (Index)
    public function index() {
        $users = User::all();
        return view(\'users.index\', [\'users\' => $users]);
    }

    // Single Action Controller метод (якщо у класі лише 1 метод)
    // public function __invoke() { ... }

    // Збереження нового користувача з валідацією
    public function store(Request $request) {
        $validated = $request->validate([
            \'name\' => \'required|string|max:255\',
            \'email\' => \'required|email|unique:users\',
            \'password\' => \'required|min:8\',
        ]);

        $user = User::create($validated);

        return response()->json([
            \'message\' => \'Користувача створено успішно\',
            \'user\' => $user
        ], 201);
    }
}
?>'),

(9, 'laravel', 'Blade Templates', 0,
'Blade — це простий, але потужний шаблонізатор, який постачається разом з Laravel. Код шаблонів Blade компілюється в чистий PHP-код та кешується.

Основні переваги та директиви Blade:
1. Спадкування шаблонів (Layouts): @extends(\'layouts.app\') вказує батьківський макет, а @section(\'content\') заповнює його секцію @yield(\'content\').
2. Відображення даних: {{ $variable }} автоматично екранує HTML. Для виведення неекранованих даних використовують {!! $raw_html !!}.
3. Умовні оператори: @if, @elseif, @else, @endif, @unless, @auth, @guest.
4. Цикли: @for, @foreach, @forelse, @while.
5. Компоненти: @include(\'partials.header\') або використання тегів компонентів <x-button />.',
'<!-- Батьківський макет: resources/views/layouts/app.blade.php -->
<html>
<head>
    <title>Додаток - @yield(\'title\')</title>
</head>
<body>
    <div class="container">
        @yield(\'content\')
    </div>
</body>
</html>

<!-- Дочірній шаблон: resources/views/home.blade.php -->
@extends(\'layouts.app\')

@section(\'title\', \'Головна сторінка\')

@section(\'content\')
    <h1>Вітаємо, {{ $name }}!</h1>

    <h3>Список навичок:</h3>
    <ul>
        @forelse($skills as $skill)
            <li>
                {{ $skill }}
                @if($skill === \'PHP\')
                    <strong>(Основна мова)</strong>
                @endif
            </li>
        @empty
            <li>Навичок ще немає.</li>
        @endforelse
    </ul>
@endsection
'),

(10, 'laravel', 'Middleware', 0, NULL, NULL),
(11, 'laravel', 'Міграції та робота з БД', 0, NULL, NULL),
(12, 'laravel', 'Eloquent ORM', 0, NULL, NULL),
(13, 'laravel', 'CRUD операції', 0, NULL, NULL),
(14, 'laravel', 'Авторизація та Authentication', 1, NULL, NULL),
(15, 'laravel', 'REST API', 1, NULL, NULL),
(16, 'laravel', 'Validation та Forms', 1, NULL, NULL);

-- Теми Symfony (3 з детальними конспектами)
INSERT INTO topics (id, branch, title, is_pro, theory_content, code_example) VALUES
(17, 'symfony', 'Symfony Routing', 0,
'Routing (маршрутизація) в Symfony співставляє вхідні HTTP-запити з діями контролерів. У Symfony маршрути можна налаштовувати кількома способами, але найсучаснішим і найпопулярнішим є використання PHP Attributes прямо в коді контролера.

Особливості маршрутизації Symfony:
1. Атрибут `#[Route]`: Додається перед класом контролера (загальний префікс) або перед його методами.
2. Вимоги (Requirements): Обмеження на параметри за допомогою регулярних виразів прямо в атрибуті.
3. Значення за замовчуванням (Defaults): Встановлення значень, якщо параметр не передано.
4. Конвертація параметрів (ParamConverter / MapEntity): Symfony може автоматично завантажити сутність з БД за її ID, переданим у роуті.',
'<?php
namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route(\'/api/v1\')] // Базовий префікс для всіх маршрутів у класі
class ProductController extends AbstractController {

    // Маршрут для отримання товару за ID
    #[Route(\'/product/{id}\', name: \'product_show\', requirements: [\'id\' => \'\d+\'], methods: [\'GET\'])]
    public function show(int $id): Response {
        // Symfony гарантує, що $id є числом
        return $this->json([
            \'id\' => $id,
            \'name\' => \'Ноутбук\',
            \'price\' => 25000
        ]);
    }
}
?>'),

(18, 'symfony', 'Controllers', 0,
'У Symfony контролер — це звичайний PHP-клас, який повертає об\'єкт `Symfony\Component\HttpFoundation\Response`.

Рекомендовано наслідувати `Symfony\Bundle\FrameworkBundle\Controller\AbstractController`. Це дає доступ до корисних хелперів:
- `$this->render(\'template.html.twig\', $data)`: рендерить Twig-шаблон.
- `$this->json($data)`: повертає JSON-відповідь.
- `$this->redirectToRoute(\'route_name\')`: робить редірект.
- `$this->createForm()`: створює об\'єкт Symfony Form.

Запити обробляються через клас `Request`:
Для доступу до HTTP-запиту, його потрібно передати як аргумент методу: `public function index(Request $request)`.',
'<?php
namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class HomeController extends AbstractController {

    #[Route(\'/hello\', name: \'hello_page\')]
    public function index(Request $request): Response {
        // Отримання GET-параметра ?name=Користувач
        $name = $request->query->get(\'name\', \'Гість\');

        // Рендеринг Twig шаблону
        return $this->render(\'home/index.html.twig\', [
            \'name\' => $name,
            \'current_time\' => new \DateTime()
        ]);
    }
}
?>'),

(19, 'symfony', 'Twig Templates', 0,
'Twig — це швидкий, безпечний та гнучкий шаблонізатор для PHP, який використовується за замовчуванням у Symfony.

Основні конструкції Twig:
1. `{{ ... }}` — Виведення інформації (автоматичне екранування).
2. `{% ... %}` — Керуючі конструкції (цикли `for`, умови `if`, успадкування шаблонів `extends`).
3. `{# ... #}` — Коментарі.

Спадкування шаблонів у Twig:
Базовий макет (base.html.twig) визначає структуру та блоки `{% block body %}{% endblock %}`. Дочірні шаблони використовують `{% extends \'base.html.twig\' %}` та перевизначають блоки.

Корисні фільтри:
`date` (форматування дат), `upper` / `lower` (регістр), `length` (довжина масиву або рядка), `raw` (виведення небезпечного HTML).',
'{# templates/base.html.twig #}
<!DOCTYPE html>
<html>
    <head>
        <title>{% block title %}Symfony App{% endblock %}</title>
    </head>
    <body>
        <main>
            {% block body %}{% endblock %}
        </main>
    </body>
</html>

{# templates/home/index.html.twig #}
{% extends \'base.html.twig\' %}

{% block title %}Головна{% endblock %}

{% block body %}
    <h1>Привіт, {{ name|upper }}!</h1>
    <p>Сьогодні: {{ current_time|date(\'d.m.Y H:i\') }}</p>

    <h3>Список завдань:</h3>
    <ul>
        {% for task in tasks %}
            <li>{{ task }}</li>
        {% else %}
            <li>Завдань немає.</li>
        {% endfor %}
    </ul>
{% endblock %}
'),

(20, 'symfony', 'Services та Dependency Injection', 0, NULL, NULL),
(21, 'symfony', 'Doctrine ORM', 0, NULL, NULL),
(22, 'symfony', 'Міграції та робота з БД', 0, NULL, NULL),
(23, 'symfony', 'CRUD операції', 0, NULL, NULL),
(24, 'symfony', 'Forms та Validation', 1, NULL, NULL),
(25, 'symfony', 'Security та Authentication', 1, NULL, NULL),
(26, 'symfony', 'REST API та Serializer', 1, NULL, NULL);

-- Очищення питань
TRUNCATE TABLE quizzes;

-- ТЕСТИ ДЛЯ PHP ТЕМИ 1 (id = 1)
-- 15 Питань Теорії (Theory)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(1, 'theory', 'Яким символом починаються всі змінні в PHP?', '["$", "@", "#", "&"]', 0),
(1, 'theory', 'Яка функція виводить тип та значення змінної?', '["print()", "echo()", "var_dump()", "printf()"]', 2),
(1, 'theory', 'Який оператор використовується для суворого порівняння (з перевіркою типу)?', '["==", "===", "=", "!="]', 1),
(1, 'theory', 'Яка версія PHP запровадила конструкцію match?', '["PHP 7.4", "PHP 8.0", "PHP 8.1", "PHP 8.2"]', 1),
(1, 'theory', 'Який тип даних не є скалярним в PHP?', '["string", "integer", "boolean", "array"]', 3),
(1, 'theory', 'Як включити режим суворої типізації у файлі?', '["declare(strict_types=1);", "enable(strict_types);", "strict_types = true;", "use strict;"]', 0),
(1, 'theory', 'Який цикл найкраще підходить для обходу масивів?', '["for", "while", "do-while", "foreach"]', 3),
(1, 'theory', 'Що повертає вираз 2 + "5" в PHP (без strict_types)?', '["Помилку типу", "Рядок \"25\"", "Число 7", "NULL"]', 2),
(1, 'theory', 'Як створюється коментар на один рядок у PHP?', '["/* коментар */", "// коментар", "<!-- коментар -->", "comment;"]', 1),
(1, 'theory', 'Який суперглобальний масив містить дані з форми, відправленої методом POST?', '["$_GET", "$_POST", "$_REQUEST", "$_SERVER"]', 1),
(1, 'theory', 'Що робить оператор ++$x на відміну від $x++?', '["Зменшує значення", "Спочатку збільшує значення, потім повертає його", "Спочатку повертає значення, потім збільшує", "Немає різниці"]', 1),
(1, 'theory', 'Яким буде результат виразу: true && false || true?', '["true", "false", "null", "помилка"]', 0),
(1, 'theory', 'Яка константа повертає версію PHP, що наразі запущена?', '["PHP_VERSION", "PHP_OS", "PHP_INT_MAX", "PHP_VERSION_ID"]', 0),
(1, 'theory', 'Які типи масивів існують в PHP?', '["Тільки індексовані", "Тільки асоціативні", "Індексовані та Асоціативні", "Динамічні та Статичні"]', 2),
(1, 'theory', 'Яка функція перевіряє, чи змінна ініціалізована і не є NULL?', '["empty()", "isset()", "is_null()", "defined()"]', 1);

-- 15 Питань Практики (Practice)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(1, 'practice', 'Що виведе наступний код: $x = 10; $y = "10"; echo ($x === $y) ? "Yes" : "No";', '["Yes", "No", "10", "Помилка синтаксису"]', 1),
(1, 'practice', 'Яким буде значення $a після коду: $a = 5; $b = $a++;', '["5", "6", "null", "4"]', 1),
(1, 'practice', 'Що виведе код: echo count([1, 2, [3, 4]]);', '["4", "2", "3", "Помилка"]', 2),
(1, 'practice', 'Що виведе код: $x = true ? "One" : false ? "Two" : "Three";', '["One", "Two", "Three", "OneTwo"]', 0),
(1, 'practice', 'Який результат виведе: echo (3 > 5) ? "A" : ((5 > 4) ? "B" : "C");', '["A", "B", "C", "Cтанеться помилка"]', 1),
(1, 'practice', 'Що буде результатом: echo implode("-", [2026, 05, 19]);', '["2026-5-19", "2026-05-19", "20260519", "Помилка"]', 1),
(1, 'practice', 'Що виведе код: $a = "hello"; echo $a[1];', '["h", "e", "l", "Помилка"]', 1),
(1, 'practice', 'Результат виконання: $x = [1, 2]; $x[] = 3; print_r($x);', '["[1,2]", "[1,2,3]", "[3,2,1]", "Помилка"]', 1),
(1, 'practice', 'Що виведе: echo strlen("PHP");', '["3", "4", "2", "6"]', 0),
(1, 'practice', 'Що виведе код: $x = "2"; echo $x * 4;', '["24", "8", "Рядок \"8\"", "Помилка типу"]', 1),
(1, 'practice', 'Що виведе код: echo (int)"15.5" + 2.5;', '["17.5", "18", "17", "Помилка"]', 0),
(1, 'practice', 'Результат виразу: echo 5 <=> 5;', '["0", "1", "-1", "true"]', 0),
(1, 'practice', 'Що виведе: $x = 0; if ($x) { echo "A"; } else { echo "B"; }', '["A", "B", "Нічого", "Помилка"]', 1),
(1, 'practice', 'Що виведе: $fruits = ["a" => "apple"]; echo $fruits[0];', '["apple", "null", "Помилка (Undefined offset)", "a"]', 2),
(1, 'practice', 'Результат: $a = "10"; echo gettype($a);', '["string", "integer", "double", "boolean"]', 0);


-- ТЕСТИ ДЛЯ PHP ТЕМИ 2 (id = 2)
-- 15 Питань Теорії (Theory)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(2, 'theory', 'Де зберігаються кукі (Cookies)?', '["На сервері", "В браузері клієнта", "У базі даних", "У файлі php.ini"]', 1),
(2, 'theory', 'Яка функція ініціалізує сесії в PHP?', '["session_open()", "session_init()", "session_start()", "start_session()"]', 2),
(2, 'theory', 'Де за замовчуванням зберігаються файли сесій?', '["В браузері", "На стороні сервера", "У БД", "Ніде не зберігаються"]', 1),
(2, 'theory', 'Який суперглобальний масив використовується для роботи з кукі?', '["$_COOKIE", "$_SESSION", "$_GET", "$_REQUEST"]', 0),
(2, 'theory', 'Яка функція видаляє файл з диску?', '["delete()", "unlink()", "remove()", "clearfile()"]', 1),
(2, 'theory', 'Який параметр функції setcookie() вказує термін її життя?', '["expire (timestamp)", "duration (seconds)", "time", "date"]', 0),
(2, 'theory', 'Який суперглобальний масив містить інформацію про завантажені файли?', '["$_POST", "$_DOWNLOADS", "$_FILES", "$_SERVER"]', 2),
(2, 'theory', 'Яка функція перевіряє, чи вказаний шлях є текою?', '["file_exists()", "is_dir()", "is_file()", "mkdir()"]', 1),
(2, 'theory', 'Яка функція зчитує весь вміст файлу в рядок?', '["fread()", "file_get_contents()", "readfile()", "fgets()"]', 1),
(2, 'theory', 'Який прапорець у file_put_contents() дозволяє дозаписувати дані у кінець файлу?', '["FILE_APPEND", "FILE_WRITE", "LOCK_EX", "FILE_ADD"]', 0),
(2, 'theory', 'Як передається ідентифікатор сесії клієнту за замовчуванням?', '["Через GET параметр", "Через Cookie PHPSESSID", "Через HTTP заголовок Auth", "Не передається"]', 1),
(2, 'theory', 'Яка функція створює нову директорію?', '["createdir()", "mkdir()", "dir_create()", "new_dir()"]', 1),
(2, 'theory', 'Яка функція повністю знищує дані поточної сесії на сервері?', '["session_destroy()", "session_unset()", "session_end()", "session_clear()"]', 0),
(2, 'theory', 'Яким символом розділяються директорії у шляху до файлів у Windows та Linux відповідно?', '["Завжди /", "Завжди \\\\", "Через константу DIRECTORY_SEPARATOR", "Розділювачів немає"]', 2),
(2, 'theory', 'Яка функція використовується для безпечного переміщення завантаженого файлу з тимчасової папки?', '["copy()", "move_uploaded_file()", "rename()", "upload_file()"]', 1);

-- 15 Питань Практики (Practice)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(2, 'practice', 'Що виведе код: session_start(); $_SESSION["user"] = "Oleg"; echo isset($_SESSION["user"]) ? 1 : 0;', '["0", "1", "Oleg", "Помилка"]', 1),
(2, 'practice', 'Який результат дасть file_exists("non_existing.txt")?', '["false (булеве)", "null", "Помилка (warning)", "0"]', 0),
(2, 'practice', 'Який код правильно відкриває файл для читання?', '["fopen(\'file.txt\', \'w\')", "fopen(\'file.txt\', \'r\')", "fopen(\'file.txt\', \'a\')", "fopen(\'file.txt\', \'x\')"]', 1),
(2, 'practice', 'Що виведе: setcookie("test", "val"); echo $_COOKIE["test"]; (відразу після виклику setcookie)', '["val", "null або попередження, бо кукі будуть доступні лише на наступному запиті", "Помилка", "1"]', 1),
(2, 'practice', 'Код: file_put_contents("x.txt", "1"); file_put_contents("x.txt", "2"); echo file_get_contents("x.txt");', '["12", "1", "2", "Помилка"]', 2),
(2, 'practice', 'Яка тимчасова назва файлу під час завантаження?', '["$_FILES[\'file\'][\'name\']", "$_FILES[\'file\'][\'tmp_name\']", "$_FILES[\'file\'][\'type\']", "$_FILES[\'file\'][\'size\']"]', 1),
(2, 'practice', 'Що робить code: chmod("file.txt", 0777);', '["Видаляє файл", "Змінює права доступу на повні", "Копіює файл", "Шифрує файл"]', 1),
(2, 'practice', 'Як перевірити чи успішно завантажено файл?', '["$_FILES[\'file\'][\'error\'] === UPLOAD_ERR_OK", "$_FILES[\'file\'][\'size\'] > 0", "isset($_FILES[\'file\'])", "Усі варіанти"]', 0),
(2, 'practice', 'Код: echo dirname("/var/www/html/index.php");', '["index.php", "/var/www/html", "/var/www", "/"]', 1),
(2, 'practice', 'Код: echo pathinfo("data.json", PATHINFO_EXTENSION);', '["data", "json", "data.json", "Помилка"]', 1),
(2, 'practice', 'Що поверне readfile("test.txt");', '["Вміст файлу та кількість виведених байтів", "Тільки вміст", "Тільки true", "Помилку"]', 0),
(2, 'practice', 'Код: $f = fopen("t.txt", "r"); echo gettype($f);', '["object", "resource", "string", "file"]', 1),
(2, 'practice', 'Як перевірити, чи файл відкрився успішно?', '["if ($f === false)", "if ($f === null)", "if (is_null($f))", "Не треба перевіряти"]', 0),
(2, 'practice', 'Яка функція видалить директорію "test_dir", якщо вона порожня?', '["rmdir(\'test_dir\')", "unlink(\'test_dir\')", "delete(\'test_dir\')", "clear(\'test_dir\')"]', 0),
(2, 'practice', 'Код: session_start(); session_unset(); echo count($_SESSION);', '["0", "1", "Помилка", "null"]', 0);


-- ТЕСТИ ДЛЯ PHP ТЕМИ 3 (id = 3)
-- 15 Питань Теорії (Theory)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(3, 'theory', 'Яке ключове слово використовується для створення класу спадкоємця?', '["implements", "extends", "parent", "extends_class"]', 1),
(3, 'theory', 'Який модифікатор робить властивість класу доступною тільки всередині цього ж класу?', '["public", "protected", "private", "static"]', 2),
(3, 'theory', 'Як називається метод класу, який викликається автоматично при створенні об\'єкта?', '["__destruct", "__construct", "__toString", "__init"]', 1),
(3, 'theory', 'Яка різниця між інтерфейсом та абстрактним класом?', '["Інтерфейс не може містити реалізації методів (до PHP 8)", "Абстрактний клас підтримує множинне наслідування", "Різниці немає", "Інтерфейси створюються через слово class"]', 0),
(3, 'theory', 'Що таке поліморфізм?', '["Приховування даних", "Спадкування методів", "Здатність об\'єктів різних класів по-різному реалізовувати однаковий метод", "Створення статичних методів"]', 2),
(3, 'theory', 'Який магічний метод викликається при спробі використати об\'єкт як рядок?', '["__call", "__get", "__toString", "__invoke"]', 2),
(3, 'theory', 'Як звернутися до методу або властивості батьківського класу всередині дочірнього?', '["this->", "parent::", "self::", "static::"]', 1),
(3, 'theory', 'Яке ключове слово дозволяє звертатися до статичних властивостей всередині класу?', '["self::", "this->", "static::", "Або self:: або static::"]', 3),
(3, 'theory', 'Чи можна створити екземпляр абстрактного класу?', '["Так", "Ні", "Тільки за допомогою new abstract", "Тільки у статичному контексті"]', 1),
(3, 'theory', 'Що таке Трейт (Trait) в PHP?', '["Клас, від якого можна наслідуватись", "Механізм повторного використання коду без множинного наслідування", "Інтерфейс із константами", "База даних"]', 1),
(3, 'theory', 'Яким ключовим словом підключається трейт у класі?', '["extends", "implements", "use", "include"]', 2),
(3, 'theory', 'Що таке конструктор властивостей (Constructor Promotion) в PHP 8?', '["Можливість оголошувати властивості прямо в аргументах конструктора", "Автоматичне створення геттерів", "Швидке створення об\'єктів", "Статичний конструктор"]', 0),
(3, 'theory', 'Яке ключове слово забороняє подальше переозначення методу або успадкування класу?', '["const", "final", "static", "private"]', 1),
(3, 'theory', 'Який оператор використовується для перевірки, чи належить об\'єкт до певного класу?', '["is_a", "instanceof", "typeof", "extends"]', 1),
(3, 'theory', 'Який магічний метод спрацьовує при зверненні до неіснуючого методу об\'єкта?', '["__get", "__call", "__set", "__invoke"]', 1);

-- 15 Питань Практики (Practice)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(3, 'practice', 'Код: class A { public static $v = 1; } echo A::$v;', '["1", "null", "Помилка", "A"]', 0),
(3, 'practice', 'Код: class B { private $x = 5; } $b = new B(); echo $b->x;', '["5", "Помилка (Cannot access private property)", "null", "0"]', 1),
(3, 'practice', 'Код: class C { public function __construct() { echo "1"; } } $obj = new C();', '["Нічого не виведе", "1", "Помилка", "C"]', 1),
(3, 'practice', 'Що виведе: class A {} class B extends A {} $b = new B(); echo ($b instanceof A) ? "Y" : "N";', '["Y", "N", "Помилка", "A"]', 0),
(3, 'practice', 'Що виведе: class X { public const A = "Hello"; } echo X::A;', '["X::A", "Hello", "Помилка", "null"]', 1),
(3, 'practice', 'Код: trait T { public function say() { echo "T"; } } class MyClass { use T; } $o = new MyClass(); $o->say();', '["T", "MyClass", "Помилка", "Нічого"]', 0),
(3, 'practice', 'Яка різниця між self та static при пізньому статичному зв\'язуванні (LSB)?', '["self посилається на клас, де оголошено метод; static — на клас, де метод викликано", "Немає різниці", "self для нестатичних методів, static для статичних", "self повільніший"]', 0),
(3, 'practice', 'Код: class A { public function foo() { echo "A"; } } class B extends A { public function foo() { echo "B"; } } $o = new B(); $o->foo();', '["A", "B", "AB", "Помилка"]', 1),
(3, 'practice', 'Код: class A { public function __invoke() { echo "Invoked"; } } $a = new A(); $a();', '["Помилка", "Invoked", "Нічого", "object"]', 1),
(3, 'practice', 'Як правильно викликати конструктор батьківського класу?', '["parent::__construct()", "super()", "__construct()", "parent::construct()"]', 0),
(3, 'practice', 'Код: class A { readonly string $name; public function __construct() { $this->name = "PHP"; } } $a = new A(); $a->name = "JS";', '["name зміниться на JS", "Помилка (Cannot modify readonly property)", "Нічого не зміниться", "null"]', 1),
(3, 'practice', 'Код: class A { public $n = 1; } $a = new A(); $b = $a; $b->n = 2; echo $a->n;', '["1", "2", "Помилка", "null"]', 1),
(3, 'practice', 'Код: class A { public $n = 1; } $a = new A(); $b = clone $a; $b->n = 2; echo $a->n;', '["1", "2", "Помилка", "null"]', 0),
(3, 'practice', 'Яким буде результат: interface I { public function f(); } class C implements I {}', '["Код успішно скомпілюється", "Помилка (Class C must implement method f)", "Нічого", "null"]', 1),
(3, 'practice', 'Магічний метод __destruct() викликається коли:', '["Об\'єкт створюється", "Об\'єкт знищується або скрипт завершується", "Об\'єкт перетворюється на рядок", "Викликається неіснуючий метод"]', 1);


-- ТЕСТИ ДЛЯ LARAVEL ТЕМИ 1 (id = 7)
-- 15 Питань Теорії (Theory)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(7, 'theory', 'В якому файлі описуються маршрути для веб-інтерфейсу в Laravel?', '["routes/web.php", "routes/api.php", "config/routes.php", "app/Routes.php"]', 0),
(7, 'theory', 'В якому файлі описуються API-маршрути з префіксом /api/?', '["routes/web.php", "routes/api.php", "routes/console.php", "routes/channels.php"]', 1),
(7, 'theory', 'Який метод Route використовується для обробки POST-запитів?', '["Route::get()", "Route::post()", "Route::put()", "Route::add()"]', 1),
(7, 'theory', 'Як зробити параметр маршруту необов\'язковим?', '["Додати знак питання (?) після імені параметра в дужках", "Додати знак оклику (!)", "Огорнути в квадратні дужки", "Ніяк"]', 0),
(7, 'theory', 'Яким методом можна задати ім\'я для маршруту?', '["->name()", "->alias()", "->id()", "->set()"]', 0),
(7, 'theory', 'Що таке Middleware в контексті маршрутів Laravel?', '["Шаблонізатор", "Механізм фільтрації HTTP-запитів (наприклад, перевірка автентифікації)", "Клас для роботи з БД", "Компонент валідації форм"]', 1),
(7, 'theory', 'Який метод Route дозволяє обробляти відразу декілька типів HTTP-запитів (наприклад GET та POST)?', '["Route::match()", "Route::any()", "Route::group()", "Route::several()"]', 0),
(7, 'theory', 'Яка команда Laravel Artisan виводить список усіх зареєстрованих маршрутів?', '["php artisan route:list", "php artisan route:show", "php artisan routes", "php artisan make:route"]', 0),
(7, 'theory', 'Як згрупувати декілька маршрутів із спільним префіксом?', '["Route::prefix()->group()", "Route::group(prefix)", "Route::setPrefix()", "Route::namespace()"]', 0),
(7, 'theory', 'Який клас використовується для посилання на контролери в маршрутах (Laravel 8+)?', '["App\\Http\\Controllers\\MyController::class", "\'MyController@show\' (рядок)", "Обидва варіанти", "Жоден"]', 2),
(7, 'theory', 'Що поверне Route::fallback()?', '["Головну сторінку", "Кастомну обробку для помилки 404 (якщо маршрут не знайдено)", "Помилку 500", "Редірект на логін"]', 1),
(7, 'theory', 'Яка глобальна функція-хелпер генерує URL за назвою іменованого маршруту?', '["url()", "route()", "redirect()", "link()"]', 1),
(7, 'theory', 'Який метод обмежує параметри маршруту за допомогою регулярних виразів?', '["->where()", "->validate()", "->regex()", "->check()"]', 0),
(7, 'theory', 'Чи мають API-маршрути захист від CSRF за замовчуванням?', '["Так", "Ні", "Тільки POST запити", "Залежить від браузера"]', 1),
(7, 'theory', 'Які методи Laravel підтримує для RESTful маршрутизації однією інструкцією?', '["Route::crud()", "Route::resource()", "Route::apiResource()", "Ресурсні методи resource() та apiResource()"]', 3);

-- 15 Питань Практики (Practice)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(7, 'practice', 'Код: Route::get(\'/user/{id}\', function($id){ return "User ".$id; }); Який результат запиту /user/5?', '["User 5", "User {id}", "Помилка 404", "Empty"]', 0),
(7, 'practice', 'Яким буде результат запиту /user/abc для маршруту: Route::get(\'/user/{id}\', ...)->where(\'id\', \'[0-9]+\');?', '["User abc", "Помилка 404 (Not Found)", "null", "Помилка 500"]', 1),
(7, 'practice', 'Як згенерувати URL для маршруту: Route::get(\'/show\', ...)->name(\'info\');?', '["route(\'info\')", "url(\'/show\')", "Обидва варіанти правильні", "show()"]', 2),
(7, 'practice', 'Код: Route::redirect(\'/a\', \'/b\'); Що відбудеться при переході на /a?', '["Завантажиться сторінка /a", "Клієнт буде перенаправлений на /b з кодом 302", "Помилка", "Нічого"]', 1),
(7, 'practice', 'Як передати параметр у хелпер route(\'profile\') для шляху /profile/{id}?', '["route(\'profile\', [\'id\' => 10])", "route(\'profile/10\')", "route(\'profile\', 10)", "Перший та третій варіанти"]', 3),
(7, 'practice', 'Який Artisan метод створює новий файл маршрутів?', '["Спеціальної команди немає, файли створюються вручну у папці routes/", "php artisan make:route", "php artisan route:create", "php artisan new:route"]', 0),
(7, 'practice', 'Код: Route::get(\'/post/{post}/comment/{comment}\', function($p, $c){ return "$p-$c"; }); Запит /post/3/comment/9 виведе:', '["3-9", "9-3", "post-comment", "Помилка"]', 0),
(7, 'practice', 'Що виведе: Route::currentRouteName() якщо ми на іменованому маршруті "home"?', '["home", "Route", "current", "null"]', 0),
(7, 'practice', 'Код: Route::view(\'/welcome\', \'welcome\'); Що робить цей запит?', '["Рендерить шаблон welcome.blade.php напряму без контролера", "Завантажує файл welcome.txt", "Помилку", "Рендерить PHP файл"]', 0),
(7, 'practice', 'Як підключити middleware "auth" до групи маршрутів?', '["Route::middleware([\'auth\'])->group(...)", "Route::group([\'auth\'])", "Route::auth()", "Тільки у файлі Kernel.php"]', 0),
(7, 'practice', 'Що виведе маршрут: Route::get(\'/user/{name?}\', function($name = \'Guest\'){ return $name; }); при запиті /user ?', '["Guest", "null", "Помилка 404", "GuestGuest"]', 0),
(7, 'practice', 'Який метод вказує домен для групи маршрутів?', '["->domain()", "->host()", "->server()", "->setDomain()"]', 0),
(7, 'practice', 'Що робить Route::permanentRedirect(\'/old\', \'/new\');?', '["Робть редірект з HTTP статусом 301", "Робть редірект з HTTP статусом 302", "Нічого", "Помилку"]', 0),
(7, 'practice', 'Код: Route::apiResource(\'photos\', PhotoController::class); Скільки маршрутів буде створено?', '["5 (без create та edit)", "7", "3", "8"]', 0),
(7, 'practice', 'Код: Route::get(\'/test\', fn() => "OK"); Який тип функції використано?', '["Стрілкова функція (Arrow function, PHP 7.4+)", "Анонімна функція", "Замикання", "Звичайний метод"]', 0);


-- ТЕСТИ ДЛЯ LARAVEL ТЕМИ 2 (id = 8)
-- 15 Питань Теорії (Theory)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(8, 'theory', 'Яка Artisan команда створює новий контролер?', '["php artisan make:controller ProductController", "php artisan controller:create ProductController", "php artisan new:controller", "php artisan create:controller"]', 0),
(8, 'theory', 'В якій папці за замовчуванням зберігаються контролери в Laravel?', '["app/Controllers", "app/Http/Controllers", "resources/controllers", "config/controllers"]', 1),
(8, 'theory', 'Який базовий клас наслідують всі контролери в Laravel?', '["App\\Http\\Controllers\\Controller", "Illuminate\\Routing\\Controller", "Symfony\\Component\\Routing\\Controller", "BaseController"]', 0),
(8, 'theory', 'Що таке Resource Controller?', '["Контролер для підключення до БД", "Контролер, що містить методи для всіх стандартних CRUD операцій", "Контролер для завантаження ресурсів (css/js)", "Кастомний контролер авторизації"]', 1),
(8, 'theory', 'Який магічний метод використовується для Single Action Controllers?', '["__construct()", "__invoke()", "__call()", "__toString()"]', 1),
(8, 'theory', 'Який клас використовується для доступу до HTTP-запиту всередині контролера?', '["Illuminate\\Http\\Request", "Symfony\\Component\\HttpFoundation\\Request", "Request", "App\\Request"]', 0),
(8, 'theory', 'Який хелпер використовується для повернення JSON відповіді з контролера?', '["response()->json()", "json()", "json_encode()", "make_json()"]', 0),
(8, 'theory', 'Яким чином можна автоматично передати параметри в метод контролера (наприклад, модель за її ID)?', '["Через Implicit Model Binding (зв\'язування моделей)", "Через сесії", "Тільки вручну роблячи запит у БД", "Через Request"]', 0),
(8, 'theory', 'Який метод контролера зазвичай відповідає за відображення форми створення ресурсу?', '["index", "create", "store", "show"]', 1),
(8, 'theory', 'Який метод контролера відповідає за збереження даних нової моделі в БД?', '["store", "create", "save", "update"]', 0),
(8, 'theory', 'Який метод контролера відображає конкретний ресурс за його ID?', '["show", "index", "view", "edit"]', 0),
(8, 'theory', 'Який метод контролера оновлює дані ресурсу в БД?', '["update", "edit", "save", "patch"]', 0),
(8, 'theory', 'Який метод контролера видаляє ресурс з БД?', '["destroy", "delete", "remove", "clear"]', 0),
(8, 'theory', 'Як підключити middleware безпосередньо в конструкторі контролера?', '["$this->middleware(\'auth\');", "Route::middleware()", "Middleware не підключається у контролерах", "Через атрибути класу"]', 0),
(8, 'theory', 'Що робить прапорець --api під час створення контролера через Artisan?', '["Створює ресурсний контролер без методів create та edit", "Створює пустий контролер", "Встановлює зв\'язок з API", "Шифрує код"]', 0);

-- 15 Питань Практики (Practice)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(8, 'practice', 'Як отримати значення параметра "title" з POST запиту в контролері?', '["$request->input(\'title\')", "$request->query(\'title\')", "$_POST[\'title\']", "$request->title"]', 3),
(8, 'practice', 'Код: public function show(User $user) { return view(\'user\', compact(\'user\')); } Який механізм тут використано?', '["Implicit Route Model Binding", "Dependency Injection", "Обидва варіанти", "Жоден"]', 2),
(8, 'practice', 'Код Artisan: php artisan make:controller PhotoController --resource. Які методи з\'являться в контролері?', '["index, create, store, show, edit, update, destroy", "Тільки index та show", "Тільки store та update", "Пустий клас"]', 0),
(8, 'practice', 'Як зробити редірект на іменований маршрут "home" з контролера?', '["return redirect()->route(\'home\');", "return redirect(\'/home\');", "return back();", "return view(\'home\');"]', 0),
(8, 'practice', 'Код: $request->has(\'email\'); Що він перевіряє?', '["Чи присутній параметр email у запиті", "Чи є email валідним", "Чи є значення email порожнім", "Чи існує такий користувач у БД"]', 0),
(8, 'practice', 'Код: $request->only([\'username\', \'password\']); Що поверне цей метод?', '["Масив, що містить тільки вказані ключі та їх значення", "Тільки true або false", "Помилку", "Текст"]', 0),
(8, 'practice', 'Код: public function __invoke() { return "Hello"; } Як викликати цей контролер у маршруті?', '["Route::get(\'/test\', TestController::class);", "Route::get(\'/test\', [TestController::class, \'__invoke\']);", "Обидва варіанти працюватимуть", "Жоден з варіантів"]', 2),
(8, 'practice', 'Як отримати файл, завантажений через форму, в контролері?', '["$request->file(\'avatar\')", "$request->avatar", "Обидва варіанти правильні", "$_FILES[\'avatar\']"]', 2),
(8, 'practice', 'Що робить метод $request->all();?', '["Повертає масив усіх вхідних даних запиту", "Перевіряє всі поля", "Видаляє всі дані", "Повертає об\'єкт Request"]', 0),
(8, 'practice', 'Як в контролері перевірити, чи запит надіслано через AJAX?', '["$request->ajax()", "$request->isXmlHttpRequest()", "Обидва варіанти", "Ніяк"]', 2),
(8, 'practice', 'Код: return response()->json([\'status\' => \'ok\']); Який HTTP код статусу буде повернуто за замовчуванням?', '["200", "201", "204", "202"]', 0),
(8, 'practice', 'Як отримати заголовки запиту в контролері?', '["$request->header(\'User-Agent\')", "$request->headers()", "Обидва варіанти", "$_SERVER[\'HTTP_USER_AGENT\']"]', 2),
(8, 'practice', 'Яка Artisan команда створить контролер із вбудованою моделлю: Photo?', '["php artisan make:controller PhotoController --model=Photo", "php artisan make:controller PhotoController -m Photo", "Обидва варіанти", "php artisan controller:photo"]', 0),
(8, 'practice', 'Код: $request->validate([\'name\' => \'required\']); Що станеться, якщо поле name відсутнє?', '["Буде автоматично згенеровано редірект назад із помилками валідації (або JSON помилка 422 для API)", "Скрипт продовжить роботу", "Виникне Fatal Error PHP", "Повернеться код 500"]', 0),
(8, 'practice', 'Як з контролера звернутися до поточної сесії?', '["$request->session()", "session()", "$_SESSION", "Через хелпер session() або метод $request->session()"]', 3);


-- ТЕСТИ ДЛЯ LARAVEL ТЕМИ 3 (id = 9)
-- 15 Питань Теорії (Theory)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(9, 'theory', 'Яке розширення мають файли шаблонів Blade в Laravel?', '[".blade.php", ".html.blade", ".twig", ".php"]', 0),
(9, 'theory', 'Яка директива Blade використовується для наслідування макету?', '["@extends", "@layout", "@include", "@parent"]', 0),
(9, 'theory', 'Яка директива Blade позначає місце, де буде виводитись дочірній контент?', '["@yield", "@section", "@show", "@content"]', 0),
(9, 'theory', 'Які символи використовуються для виведення екранованих даних в Blade?', '["{{ $variable }}", "{!! $variable !!}", "{% $variable %}", "<%= $variable %>"]', 0),
(9, 'theory', 'Які символи використовуються для виведення сирих (не екранованих) даних?', '["{!! $variable !!}", "{{ $variable }}", "{{-- $variable --}}", "<% $variable %>"]', 0),
(9, 'theory', 'Як написати коментар, який не потрапить у фінальний HTML?', '["{{-- коментар --}}", "<!-- коментар -->", "/* коментар */", "// коментар"]', 0),
(9, 'theory', 'Яка директива Blade використовується для підключення допоміжних шаблонів (partials)?', '["@include", "@extends", "@inject", "@use"]', 0),
(9, 'theory', 'Яка директива Blade є аналогом циклу foreach, але підтримує виведення альтернативного тексту, якщо масив порожній?', '["@forelse", "@foreach", "@for", "@empty"]', 0),
(9, 'theory', 'Яка директива Blade автоматично додає приховане поле з токеном захисту від міжсайтової підробки запитів?', '["@csrf", "@token", "@xsrf", "@security"]', 0),
(9, 'theory', 'Яка директива Blade використовується для перевірки, чи користувач авторизований?', '["@auth", "@guest", "@if(auth)", "@user"]', 0),
(9, 'theory', 'Яка директива Blade використовується для виведення помилок валідації конкретного поля?', '["@error", "@errors", "@validate", "@message"]', 0),
(9, 'theory', 'Який префікс мають класи-компоненти Blade за замовчуванням (у тегах)?', '["<x-", "<blade-", "<component-", "<laravel-"]', 0),
(9, 'theory', 'Де зберігаються скомпільовані шаблони Blade?', '["storage/framework/views", "resources/views", "bootstrap/cache", "public/views"]', 0),
(9, 'theory', 'Яка директива Blade використовується для зміни HTTP-методу у формі (наприклад, для PUT чи DELETE)?', '["@method(\'PUT\')", "<input type=\'method\'>", "@csrf_method", "@http"]', 0),
(9, 'theory', 'Яка директива Blade дозволяє підключати CSS чи JS код до стеків, визначених у макеті?', '["@push", "@stack", "@include", "@yield"]', 0);

-- 15 Питань Практики (Practice)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(9, 'practice', 'Код: {{ $name ?? "Гість" }}. Що виведеться, якщо $name не визначена?', '["Гість", "null", "Помилка (Undefined variable)", "Нічого"]', 0),
(9, 'practice', 'Код: @unless(auth()->check()) guest @endunless. Коли виведеться рядок "guest"?', '["Коли користувач не авторизований", "Коли користувач авторизований", "Завжди", "Ніколи"]', 0),
(9, 'practice', 'Як вивести перший елемент масиву $users, перевіривши його наявність?', '["{{ $users[0] ?? \'\' }}", "@if(count($users)) {{ $users[0] }} @endif", "Обидва варіанти правильні", "$users[0]"]', 2),
(9, 'practice', 'Що виведеться у шаблоні при використанні {{ "<b>PHP</b>" }}?', '["Рядок &lt;b&gt;PHP&lt;/b&gt; (теги виведуться як текст)", "Слово PHP жирним шрифтом", "Помилка", "Нічого"]', 0),
(9, 'practice', 'Що виведеться у шаблоні при використанні {!! "<b>PHP</b>" !!}?', '["Слово PHP жирним шрифтом", "Рядок &lt;b&gt;PHP&lt;/b&gt;", "Помилка", "Нічого"]', 0),
(9, 'practice', 'Код: @foreach ($users as $user) {{ $loop->iteration }} @endforeach. Що виведе $loop->iteration?', '["Поточний індекс циклу (починаючи з 1)", "Поточний індекс починаючи з 0", "Загальну кількість елементів", "Помилку"]', 0),
(9, 'practice', 'Що виведе $loop->first всередині циклу @foreach?', '["Булеве значення true тільки для першої ітерації", "Індекс першого елемента", "Перший елемент масиву", "null"]', 0),
(9, 'practice', 'Як звернутися до вмісту батьківської секції всередині перевизначеної секції @section?', '["@parent", "@yield", "@extends", "@super"]', 0),
(9, 'practice', 'Яка Artisan команда очищає кеш скомпільованих шаблонів Blade?', '["php artisan view:clear", "php artisan cache:clear", "php artisan config:clear", "php artisan route:clear"]', 0),
(9, 'practice', 'Як передати масив даних [\'title\' => \'Hello\'] у шаблон Blade при виклику з контролера?', '["return view(\'welcome\', [\'title\' => \'Hello\']);", "return view(\'welcome\')->with(\'title\', \'Hello\');", "return view(\'welcome\', compact(\'title\')) (якщо $title визначена)", "Усі варіанти правильні"]', 3),
(9, 'practice', 'Код: @json($array). Що робить ця директива?', '["Рендерить масив у форматі JSON (еквівалент json_encode)", "Перетворює JSON на об\'єкт", "Видаляє масив", "Помилку"]', 0),
(9, 'practice', 'Як відобразити шаблон, який знаходиться у папці resources/views/admin/dashboard.blade.php?', '["view(\'admin.dashboard\')", "view(\'admin/dashboard\')", "Обидва варіанти правильні", "view(\'dashboard\')"]', 2),
(9, 'practice', 'Код: @dd($var). Що станеться при виконанні?', '["Викличеться функція dump and die (виведення змінної та зупинка виконання скрипту)", "Рендериться HTML верстка", "Помилка", "Нічого"]', 0),
(9, 'practice', 'Як визначити стек з назвою "scripts" у макеті?', '["@stack(\'scripts\')", "@yield(\'scripts\')", "@section(\'scripts\')", "@push(\'scripts\')"]', 0),
(9, 'practice', 'Як передати змінні у підключений шаблон: @include(\'banner\', [\'text\' => \'Hello\'])?', '["Змінні будуть доступні у файлі banner.blade.php як $text", "Потрібно оголошувати через session", "Помилка", "Тільки глобально"]', 0);


-- ТЕСТИ ДЛЯ SYMFONY ТЕМИ 1 (id = 17)
-- 15 Питань Теорії (Theory)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(17, 'theory', 'Яка анотація/атрибут використовується для налаштування маршрутів у Symfony 5.2+?', '["#[Route]", "@Route", "Route::get()", "@Page"]', 0),
(17, 'theory', 'В якому форматі за замовчуванням можна описувати маршрути в Symfony?', '["XML", "YAML", "PHP Attributes (Attributes)", "Усі перелічені формати підтримуються"]', 3),
(17, 'theory', 'Яка Artisan-подібна консольна команда виводить список усіх маршрутів у Symfony?', '["php bin/console debug:router", "php bin/console route:list", "php bin/console router:show", "symfony routes"]', 0),
(17, 'theory', 'Як позначити параметр маршруту як необов\'язковий у Symfony?', '["Встановити значення за замовчуванням для відповідного аргументу в методі контролера", "Додати знак ?", "Використати NULL", "Ніяк"]', 0),
(17, 'theory', 'Яка опція в атрибуті Route обмежує типи HTTP методів (наприклад, тільки GET)?', '["methods: [\'GET\']", "requirements: [\'GET\']", "type: \'GET\'", "strict: true"]', 0),
(17, 'theory', 'За допомогою якого розділу в атрибуті Route задається регулярний вираз для валідації параметра?', '["requirements", "defaults", "methods", "options"]', 0),
(17, 'theory', 'Що таке ParamConverter у Symfony?', '["Компонент, що автоматично конвертує параметри запиту (наприклад, ID) в об\'єкти сутностей (Entity)", "Сервіс для зміни типу даних", "Конвертер JSON в XML", "Механізм шифрування"]', 0),
(17, 'theory', 'В якому класі описані базові методи генерації URL в Symfony?', '["Symfony\\Component\\Routing\\Generator\\UrlGeneratorInterface", "Router", "UrlHelper", "AbstractController"]', 0),
(17, 'theory', 'Яка опція в атрибуті Route дозволяє встановити значення за замовчуванням для параметра?', '["defaults: [...]", "requirements: [...]", "methods: [...]", "options: [...]"]', 0),
(17, 'theory', 'Який файл конфігурації у Symfony конфігурує завантаження маршрутів з атрибутів контролерів?', '["config/routes.yaml", "config/packages/routing.yaml", "config/services.yaml", "public/index.php"]', 0),
(17, 'theory', 'Чи можна повісити один атрибут Route на весь клас Контролера?', '["Так, це задасть загальний префікс шляху або назви маршрутів для всіх методів", "Ні, атрибут можна додавати тільки на методи", "Тільки в режимі DEV", "Ні"]', 0),
(17, 'theory', 'Як викликати генерацію абсолютного URL у Symfony?', '["UrlGeneratorInterface::ABSOLUTE_URL", "UrlGeneratorInterface::RELATIVE_PATH", "generateUrl(absolute = true)", "force_absolute"]', 0),
(17, 'theory', 'Яка утиліта Symfony допомагає протестувати, який саме маршрут відповідає конкретному URL?', '["php bin/console router:match", "php bin/console debug:router", "php bin/console test:route", "symfony match"]', 0),
(17, 'theory', 'Які типи параметрів підтримує маршрутизатор за замовчуванням?', '["Лише рядки", "Лише цифри", "Рядки, цифри та будь-які символи відповідно до налаштованих вимог", "Тільки булеві значення"]', 2),
(17, 'theory', 'Який атрибут використовується у Symfony 6+ для швидкого отримання Entity без ParamConverter?', '["#[MapEntity]", "#[Entity]", "#[InjectEntity]", "#[EntityParam]"]', 0);

-- 15 Питань Практики (Practice)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(17, 'practice', 'Код: #[Route(\'/post/{id}\', name: \'post_show\', requirements: [\'id\' => \'\d+\'])] Який запит підійде?', '["/post/15", "/post/abc", "/post/15/details", "/post"]', 0),
(17, 'practice', 'Яка помилка виникне, якщо перейти на /post/abc для попереднього маршруту?', '["Помилка 404 (Not Found)", "Помилка 500 (Internal Server Error)", "Помилка 403", "Нічого не відбудеться"]', 0),
(17, 'practice', 'Як згенерувати відносний шлях для маршруту "post_show" з параметром id=5 в контролері?', '["$this->generateUrl(\'post_show\', [\'id\' => 5])", "route(\'post_show\', 5)", "url(\'post_show\', [\'id\' => 5])", "$this->redirectToRoute(\'post_show\')"]', 0),
(17, 'practice', 'Що виведеться в консолі при запуску php bin/console debug:router без параметрів?', '["Список усіх зареєстрованих маршрутів додатка", "Помилка синтаксису", "Лише API маршрути", "Конфігурація сервера"]', 0),
(17, 'practice', 'Код: #[Route(\'/blog/{page<\d+>}\', name: \'blog_list\')] Який синтаксис використано для валідації page?', '["Вбудовані вимоги (Inline requirements)", "Регулярні вирази PHP", "Заглушка", "Помилка синтаксису"]', 0),
(17, 'practice', 'Код: #[Route(\'/user/{name}\', defaults: [\'name\' => \'Guest\'])] Який шлях відповідає цьому маршруту?', '["Обидва варіанти: /user та /user/John", "Тільки /user", "Тільки /user/John", "/user/{name}"]', 0),
(17, 'practice', 'Як в Symfony згенерувати absolute URL в Twig шаблоні?', '["{{ url(\'route_name\', {id: 5}) }}", "{{ path(\'route_name\', {id: 5}) }}", "{{ absolute_url(\'route_name\') }}", "{{ link(\'route_name\') }}"]', 0),
(17, 'practice', 'Як в Symfony згенерувати relative path в Twig шаблоні?', '["{{ path(\'route_name\', {id: 5}) }}", "{{ url(\'route_name\', {id: 5}) }}", "{{ link() }}", "{{ route() }}"]', 0),
(17, 'practice', 'Який HTTP статус код повернеться за замовчуванням при редіректі через $this->redirectToRoute()?', '["302", "301", "200", "307"]', 0),
(17, 'practice', 'Код: #[Route(\'/api/posts\', methods: [\'POST\'])] Що відбудеться при GET запиті на /api/posts?', '["Помилка 405 (Method Not Allowed)", "Помилка 404", "Помилка 500", "Успішна відповідь"]', 0),
(17, 'practice', 'Код: php bin/console router:match /api/v1/users. Що робить ця команда?', '["Показує, який саме контролер і маршрут обробляє цей URL", "Запускає тестування", "Видаляє маршрут", "Показує JSON відповідь"]', 0),
(17, 'practice', 'Як передати локаль у маршрут, наприклад /en/about або /ua/about?', '["#[Route(\'/{_locale}/about\', requirements: [\'_locale\' => \'en|ua\'])]", "Локаль передається тільки через сесії", "Через заголовок Cookie", "Тільки в файлі config"]', 0),
(17, 'practice', 'Що виведеться, якщо параметр locale у попередньому питанні не передати, а в defaults прописано [_locale => ua]?', '["Локаль встановиться в ua", "Помилка 404", "Помилка 500", "Буде використано en"]', 0),
(17, 'practice', 'Яким чином можна підключити окремий файл маршрутів на YAML у Symfony?', '["Описати його завантаження в config/routes.yaml", "Він підключиться автоматично", "Через ін\'єкцію залежностей", "Ніяк"]', 0),
(17, 'practice', 'Як у Symfony примусово перенаправити запит з HTTP на HTTPS на рівні маршрутизації?', '["Додати опцію schemes: [\'https\'] в атрибут #[Route]", "Тільки через .htaccess", "Тільки через Nginx", "Це робиться в AppKernel"]', 0);


-- ТЕСТИ ДЛЯ SYMFONY ТЕМИ 2 (id = 18)
-- 15 Питань Теорії (Theory)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(18, 'theory', 'Яка консольна команда Symfony створює новий контролер?', '["php bin/console make:controller", "php bin/console controller:create", "symfony make:controller", "php artisan make:controller"]', 0),
(18, 'theory', 'В якій папці за замовчуванням зберігаються контролери у Symfony?', '["src/Controller", "src/Controllers", "app/Controller", "config/controllers"]', 0),
(18, 'theory', 'Який базовий клас рекомендується наслідувати для контролерів Symfony?', '["Symfony\\Bundle\\FrameworkBundle\\Controller\\AbstractController", "Symfony\\Component\\Routing\\Controller", "Controller", "BaseController"]', 0),
(18, 'theory', 'Який клас представляє HTTP-відповідь у Symfony?', '["Symfony\\Component\\HttpFoundation\\Response", "Symfony\\Component\\HttpFoundation\\JsonResponse", "Response", "App\\Response"]', 0),
(18, 'theory', 'Який клас представляє HTTP-запит у Symfony?', '["Symfony\\Component\\HttpFoundation\\Request", "Request", "App\\Request", "Symfony\\Http\\Request"]', 0),
(18, 'theory', 'Який хелпер-метод використовується для рендерингу Twig-шаблону з контролера?', '["$this->render()", "$this->renderView()", "view()", "$this->twig()"]', 0),
(18, 'theory', 'Який хелпер-метод повертає JsonResponse з контролера?', '["$this->json()", "json_encode()", "new JsonResponse()", "$this->json() або new JsonResponse()"]', 3),
(18, 'theory', 'Як отримати доступ до сервісу з контейнера залежностей (Dependency Injection) всередині методу контролера?', '["Вказати тип сервісу як аргумент методу контролера (Type-hinting)", "Викликати глобальний метод getService()", "Через $_GET", "Тільки через конструктор"]', 0),
(18, 'theory', 'Який об\'єкт повертає метод $this->redirectToRoute()?', '["Symfony\\Component\\HttpFoundation\\RedirectResponse", "Response", "string", "null"]', 0),
(18, 'theory', 'Де в контролері Symfony описується ініціалізація початкових залежностей класу?', '["У конструкторі __construct()", "В методі index()", "В методі initialize()", "У спеціальному файлі yaml"]', 0),
(18, 'theory', 'Як згенерувати виняток 404 (Not Found) в контролері Symfony?', '["throw $this->createNotFoundException()", "return new Response(404)", "throw new Exception()", "exit(404)"]', 0),
(18, 'theory', 'Який об\'єкт використовується для роботи з Flash-повідомленнями (сесіями) у Symfony?', '["$this->addFlash()", "FlashBag", "$request->getSession()->getFlashBag()", "Всі варіанти правильні"]', 3),
(18, 'theory', 'Чи обов\'язково контролеру наслідувати AbstractController?', '["Ні, контролером може бути будь-який клас (POPO), але тоді не буде доступу до зручних хелперів", "Так, обов\'язково", "Тільки для API", "Тільки в версіях до Symfony 5"]', 0),
(18, 'theory', 'Який клас використовується для авторизації доступу до методів контролера на рівні коду?', '["#[IsGranted]", "#[Security]", "Обидва варіанти", "Жоден"]', 2),
(18, 'theory', 'Який сервіс Symfony відповідає за рендеринг Twig шаблонів?', '["twig", "Twig\\Environment", "TemplateRenderer", "Обидва перші варіанти"]', 3);

-- 15 Питань Практики (Practice)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(18, 'practice', 'Як отримати значення параметра "search" з GET запиту в контролері?', '["$request->query->get(\'search\')", "$request->request->get(\'search\')", "$request->get(\'search\')", "$_GET[\'search\']"]', 0),
(18, 'practice', 'Як отримати значення параметра "email" з POST запиту в контролері?', '["$request->request->get(\'email\')", "$request->query->get(\'email\')", "$request->headers->get(\'email\')", "$_POST[\'email\']"]', 0),
(18, 'practice', 'Код: $session = $request->getSession(); Як записати туди значення?', '["$session->set(\'name\', \'value\')", "$session->put(\'name\', \'value\')", "$_SESSION[\'name\'] = \'value\'", "$session->write(\'name\', \'value\')"]', 0),
(18, 'practice', 'Який результат виконання: return new Response(\'Hello\');?', '["Повернеться проста текстова відповідь \"Hello\" з кодом 200", "Помилка", "Рендериться шаблон Hello.html.twig", "JSON відповідь"]', 0),
(18, 'practice', 'Код: $this->addFlash(\'success\', \'Збережено!\'); Де це повідомлення зазвичай виводиться?', '["У Twig шаблоні на наступному запиті", "У консолі", "У логах", "Ніде"]', 0),
(18, 'practice', 'Як отримати заголовки запиту в контролері?', '["$request->headers->get(\'User-Agent\')", "$request->getHeader()", "$_SERVER", "$request->query"]', 0),
(18, 'practice', 'Код: #[IsGranted(\'ROLE_ADMIN\')] перед методом контролера. Що відбудеться, якщо користувач без цієї ролі перейде за цим маршрутом?', '["Symfony викине AccessDeniedException (код 403)", "Користувач перейде на головну", "Помилка 500", "Нічого"]', 0),
(18, 'practice', 'Як отримати JSON тіло запиту (надіслане через React/Axios) в контролері Symfony?', '["json_decode($request->getContent(), true)", "$request->request->all()", "$request->query->all()", "$_POST"]', 0),
(18, 'practice', 'Код: return $this->json([\'status\' => \'ok\'], 201); Який код статусу повернеться?', '["201 (Created)", "200 (OK)", "204 (No Content)", "500"]', 0),
(18, 'practice', 'Яким чином ін\'єктувати LoggerInterface у метод контролера?', '["public function index(LoggerInterface $logger)", "Викликати new Logger()", "Через global $logger", "Це неможливо у методі"]', 0),
(18, 'practice', 'Як перевірити чи користувач авторизований всередині контролера?', '["$this->getUser() !== null", "$this->isGranted(\'IS_AUTHENTICATED_FULLY\')", "Обидва варіанти правильні", "$request->isAuth()"]', 2),
(18, 'practice', 'Код: return $this->redirectToRoute(\'homepage\'); Що буде результатом?', '["Робіть редірект на маршрут з назвою \"homepage\"", "Рендериться шаблон homepage.html", "Помилка", "Нічого"]', 0),
(18, 'practice', 'Яка Artisan-подібна команда генерує файл конфігурації сервісу?', '["Сервіси створюються та реєструються автоматично через autowire", "php bin/console make:service", "php bin/console service:create", "symfony new:service"]', 0),
(18, 'practice', 'Як отримати IP-адресу клієнта в контролері Symfony?', '["$request->getClientIp()", "$request->getIp()", "$_SERVER[\'REMOTE_ADDR\']", "$request->ip"]', 0),
(18, 'practice', 'Код: $request->files->get(\'avatar\'); Що він повертає?', '["Об\'єкт класу Symfony\\Component\\HttpFoundation\\File\\UploadedFile або null", "Масив файлів", "Тимчасовий шлях", "Помилку"]', 0);


-- ТЕСТИ ДЛЯ SYMFONY ТЕМИ 3 (id = 19)
-- 15 Питань Теорії (Theory)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(19, 'theory', 'Яке розширення файлу мають шаблони Twig у Symfony?', '[".html.twig", ".twig.html", ".twig", ".html"]', 0),
(19, 'theory', 'Який блок коментарів використовується у Twig?', '["{# коментар #}", "<!-- коментар -->", "/* коментар */", "{{-- коментар --}}"]', 0),
(19, 'theory', 'Які символи використовуються для виведення даних у Twig?', '["{{ variable }}", "{% variable %}", "{# variable #}", "<%= variable %>"]', 0),
(19, 'theory', 'Які символи використовуються для керуючих конструкцій (цикли, умови) у Twig?', '["{% control %}", "{{ control }}", "{# control #}", "<% control %>"]', 0),
(19, 'theory', 'Який тег використовується для наслідування шаблонів у Twig?', '["{% extends \'base.html.twig\' %}", "{% inherits \'base\' %}", "{{ extends() }}", "@extends"]', 0),
(19, 'theory', 'Які конструкції використовуються для створення блоків у Twig?', '["{% block name %}{% endblock %}", "{{ block(\'name\') }}", "@block(\'name\')", "Блоки не підтримуються Twig"]', 0),
(19, 'theory', 'Який фільтр використовується для виведення безпечного не екранованого HTML коду?', '["raw", "safe", "html", "unescaped"]', 0),
(19, 'theory', 'Який фільтр у Twig використовується для форматування дат?', '["date", "format_date", "time", "date_format"]', 0),
(19, 'theory', 'Яка конструкція є аналогом циклу foreach, але підтримує виведення тексту, якщо масив порожній?', '["{% for item in items %} ... {% else %} ... {% endfor %}", "{% forelse %}", "{% for %} ... {% empty %}", "Тільки звичайний if перед циклом"]', 0),
(19, 'theory', 'Яка функція Twig генерує шлях за назвою маршруту (відносний URL)?', '["path()", "url()", "route()", "link()"]', 0),
(19, 'theory', 'Яка функція Twig генерує абсолютний URL (включаючи схему та домен)?', '["url()", "path()", "absolute_url()", "link()"]', 0),
(19, 'theory', 'Яка функція в Twig підключає інший шаблон (наприклад, шапку сайту)?', '["include()", "import()", "require()", "render()"]', 0),
(19, 'theory', 'Як вивести довжину масиву або рядка у Twig?', '["Використати фільтр |length", "Метод .length", "Функція count()", "Фільтр |count"]', 0),
(19, 'theory', 'В якій папці за замовчуванням зберігаються Twig шаблони у Symfony 5+?', '["templates", "templates/views", "assets/templates", "app/Resources/views"]', 0),
(19, 'theory', 'Яким символом позначається застосування фільтрів до змінних у Twig?', '["Символом вертикальної риски |", "Символом крапки .", "Символом стрілочки ->", "Символом двокрапки :"]', 0);

-- 15 Питань Практики (Practice)
INSERT INTO quizzes (topic_id, type, question, options, correct_option) VALUES
(19, 'practice', 'Код: {{ name|default("Гість") }}. Що виведеться, якщо name не передано?', '["Гість", "null", "Помилка", "Нічого"]', 0),
(19, 'practice', 'Код: {{ "now"|date("Y") }}. Що виведеться при виконанні у 2026 році?', '["2026", "now", "Помилка", "2026-05-19"]', 0),
(19, 'practice', 'Яким буде результат виконання: {{ "hello"|upper }}?', '["HELLO", "Hello", "hello", "Помилка"]', 0),
(19, 'practice', 'Код: {% if user is defined %} Hello {% endif %}. Коли виведеться рядок "Hello"?', '["Якщо змінна user існує та ініціалізована", "Якщо user не є NULL", "Завжди", "Ніколи"]', 0),
(19, 'practice', 'Як звернутися до батьківського блоку всередині перевизначеного блоку?', '["{{ parent() }}", "{% parent %}", "{{ super() }}", "@parent"]', 0),
(19, 'practice', 'Яка консольна команда очищає кеш шаблонів Twig разом із загальним кешем?', '["php bin/console cache:clear", "php bin/console twig:clear", "symfony cache:clear", "twig-clear"]', 0),
(19, 'practice', 'Код: {{ [1, 2, 3]|join("-") }}. Що виведе цей фільтр?', '["1-2-3", "123", "Помилка", "1,2,3"]', 0),
(19, 'practice', 'Код: {{ 10.55|round }}. Що виведе цей рядок?', '["11", "10", "10.6", "10.5"]', 0),
(19, 'practice', 'Як у Twig перевірити, чи є число парним?', '["{% if number is even %}", "{% if number % 2 == 0 %}", "Обидва варіанти правильні", "Тільки перший варіант"]', 2),
(19, 'practice', 'Код: {{ path(\'post_show\', {id: 5}) }}. Що буде результатом, якщо роут має шлях /post/{id}?', '["/post/5", "http://localhost/post/5", "/post?id=5", "Помилка"]', 0),
(19, 'practice', 'Як уникнути автоматичного екранування символів для цілого блоку коду в Twig?', '["{% autoescape false %} ... {% endautoescape %}", "Тільки через фільтр |raw на кожній змінній", "Це неможливо", "Twig не екранує дані автоматично"]', 0),
(19, 'practice', 'Код: {{ app.user.username ?? \'\' }}. Який об\'єкт представляє app у Symfony Twig?', '["Глобальний контейнер змінних Symfony (Global variables)", "Об\'єкт додатка", "Помилка", "Null"]', 0),
(19, 'practice', 'Як підключити CSS файл за допомогою функції asset()?', '["<link rel=\'stylesheet\' href=\'{{ asset(\"css/style.css\") }}\'>", "<link href=\'css/style.css\'>", "Через path()", "Це робиться у контролері"]', 0),
(19, 'practice', 'Як у Twig створити посилання на головну сторінку, якщо ім\'я маршруту "homepage"?', '["<a href=\'{{ path(\"homepage\") }}\'>", "<a href=\'{{ url(\"homepage\") }}\'>", "Обидва варіанти генерують валідне посилання", "homepage()"]', 2),
(19, 'practice', 'Код: {% set age = 18 %}. Що робить цей рядок?', '["Створює локальну змінну age зі значенням 18", "Перевіряє чи age рівне 18", "Помилка", "Нічого"]', 0);
