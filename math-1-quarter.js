// Дополнительная тема: образовательный минимум за 1 четверть (10 класс).
// Источник: загруженный пользователем файл «1 четверть (1).pdf».
database.algebra_geometry_q1 = {
  name: "Алгебра и геометрия — 1 четверть",
  tasks: [
    { type: "choice", question: "Раскройте квадрат суммы:", content: "(a + b)²", options: ["a² + 2ab + b²", "a² − 2ab + b²", "a² + b²"], correct: "a² + 2ab + b²" },
    { type: "choice", question: "Раскройте квадрат разности:", content: "(a − b)²", options: ["a² + 2ab + b²", "a² − 2ab + b²", "a² − b²"], correct: "a² − 2ab + b²" },
    { type: "choice", question: "Разложите разность квадратов:", content: "a² − b²", options: ["(a − b)(a + b)", "(a + b)²", "(a − b)²"], correct: "(a − b)(a + b)" },
    { type: "choice", question: "Раскройте куб суммы:", content: "(a + b)³", options: ["a³ + 3a²b + 3ab² + b³", "a³ − 3a²b + 3ab² − b³", "a³ + b³"], correct: "a³ + 3a²b + 3ab² + b³" },
    { type: "choice", question: "Выберите формулу разности кубов:", content: "a³ − b³", options: ["(a − b)(a² + ab + b²)", "(a + b)(a² − ab + b²)", "(a − b)(a² − ab + b²)"], correct: "(a − b)(a² + ab + b²)" },
    { type: "input", question: "Вычислите по формуле сокращённого умножения:", content: "(x + 3)² = x² + __x + 9", correct: "6" },
    { type: "input", question: "Вычислите по формуле сокращённого умножения:", content: "(x − 5)² = x² − __x + 25", correct: "10" },
    { type: "choice", question: "Решите неравенство методом интервалов:", content: "x² − 9 < 0", options: ["(−3; 3)", "(−∞; −3) ∪ (3; +∞)", "[−3; 3]"], correct: "(−3; 3)" },
    { type: "choice", question: "Какие точки являются корнями числителя?", content: "(x + 1)(x + 3) / (2 − x) ≥ 0", options: ["−1 и −3", "−1 и 2", "−3 и 2"], correct: "−1 и −3" },
    { type: "choice", question: "Какую точку нужно исключить из области определения?", content: "(x + 1)(x + 3) / (2 − x) ≥ 0", options: ["x = 2", "x = −1", "x = −3"], correct: "x = 2" },
    { type: "choice", question: "Выберите решение неравенства:", content: "(x + 1)(x + 3) / (2 − x) ≥ 0", options: ["(−∞; −3] ∪ [−1; 2)", "(−3; −1)", "[−3; 2]"], correct: "(−∞; −3] ∪ [−1; 2)" },
    { type: "choice", question: "Чему равна площадь прямоугольного треугольника с катетами a и b?", content: "S = ?", options: ["ab / 2", "ab", "a + b"], correct: "ab / 2" },
    { type: "choice", question: "Формула площади произвольного треугольника через основание и высоту:", content: "S = ?", options: ["ah / 2", "ah", "a²"], correct: "ah / 2" },
    { type: "input", question: "Найдите площадь квадрата со стороной 7:", content: "S = a² = ?", correct: "49" },
    { type: "choice", question: "Формула площади трапеции:", content: "S = ?", options: ["((a + b) / 2) · h", "ab", "a · h"], correct: "((a + b) / 2) · h" },
    { type: "choice", question: "Формула площади прямоугольника:", content: "S = ?", options: ["ab", "ah / 2", "a²√3 / 4"], correct: "ab" },
    { type: "choice", question: "Формула площади параллелограмма:", content: "S = ?", options: ["ah", "ab / 2", "a²"], correct: "ah" },
    { type: "choice", question: "Формула площади правильного треугольника:", content: "S = ?", options: ["a²√3 / 4", "a²", "ab / 2"], correct: "a²√3 / 4" },
    { type: "choice", question: "Формула площади ромба через диагонали c и d:", content: "S = ?", options: ["cd / 2", "cd", "c + d"], correct: "cd / 2" },
    { type: "input", question: "Найдите площадь прямоугольника со сторонами 4 и 6:", content: "S = ?", correct: "24" },
    { type: "choice", question: "Сформулируйте теорему синусов:", content: "Отношение стороны треугольника к синусу противолежащего угла равно…", options: ["диаметру описанной окружности", "радиусу вписанной окружности", "периметру треугольника"], correct: "диаметру описанной окружности" },
    { type: "choice", question: "Выберите запись теоремы синусов:", content: "Для сторон a, b, c и углов A, B, C", options: ["a/sin A = b/sin B = c/sin C = 2R", "a² = b² + c² − 2bc cos A", "a/sin B = b/sin A"], correct: "a/sin A = b/sin B = c/sin C = 2R" },
    { type: "choice", question: "В теореме синусов R — это:", content: "a/sin A = 2R", options: ["радиус описанной окружности", "радиус вписанной окружности", "высота треугольника"], correct: "радиус описанной окружности" },
    { type: "choice", question: "Выберите формулу теоремы косинусов:", content: "Сторона a лежит напротив угла A", options: ["a² = b² + c² − 2bc cos A", "a/sin A = 2R", "a² = b² + c²"], correct: "a² = b² + c² − 2bc cos A" },
    { type: "choice", question: "В теореме косинусов угол A расположен…", content: "a² = b² + c² − 2bc cos A", options: ["между сторонами b и c", "напротив стороны b", "между сторонами a и b"], correct: "между сторонами b и c" },
    { type: "input", question: "По теореме косинусов: b = 3, c = 4, A = 90°. Найдите a²:", content: "a² = 3² + 4² − 2·3·4·cos 90° = ?", correct: "25" },
    { type: "choice", question: "Какой шаг выполняют первым при решении неравенства методом интервалов?", content: "Выберите правильный порядок действий", options: ["Переносят всё в одну сторону, чтобы справа был 0", "Сразу выбирают ответ", "Возводят обе части в квадрат"], correct: "Переносят всё в одну сторону, чтобы справа был 0" },
    { type: "choice", question: "Что отмечают на числовой оси при методе интервалов?", content: "После разложения на множители", options: ["Корни числителя и знаменателя с учётом ОДЗ", "Только положительные числа", "Только число 0"], correct: "Корни числителя и знаменателя с учётом ОДЗ" }
  ]
};

// Перерисовываем список тем после подключения дополнительного набора.
if (typeof initTopics === "function") initTopics();
