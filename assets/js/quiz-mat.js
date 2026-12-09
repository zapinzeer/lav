(function () {
'use strict';
var H = window.LAV_QH, t = H.t, C = H.C, M = H.M, B = H.B, N = H.N;
var Q = window.LAV_QUIZZES;

Q.MAT01 = H.quiz(t('Kvadratne nejednačine · mali test', 'Quadratic inequalities · short test'), [
  C('Koje je rešenje nejednačine x² − 5x + 6 < 0?', 'What is the solution of x² − 5x + 6 < 0?',
    ['x ∈ (2, 3)', 'x ∈ (−∞, 2) ∪ (3, +∞)', 'x ∈ [2, 3]', 'x ∈ ∅'], 0, 'postupak', 'Nule su 2 i 3, a > 0, pa je trinom negativan između nula. Znak je strog, pa su zagrade otvorene.', 'The roots are 2 and 3, a > 0, so the trinomial is negative between the roots. The sign is strict, so the brackets are open.'),
  C('Koje je rešenje nejednačine x² − 4 ≥ 0?', 'What is the solution of x² − 4 ≥ 0?',
    ['x ∈ (−∞, −2] ∪ [2, +∞)', 'x ∈ [−2, 2]', 'x ∈ (−2, 2)', 'x ∈ [2, +∞)'], 0, 'postupak', 'Nule su −2 i 2. Za a > 0 trinom je pozitivan van nula, a ≥ uključuje i same nule.', 'The roots are −2 and 2. For a > 0 the trinomial is positive outside the roots, and ≥ includes the roots themselves.'),
  B('Ako je D < 0, nejednačina ax² + bx + c > 0 nikad nema rešenja.', 'If D < 0, the inequality ax² + bx + c > 0 never has a solution.', false, 'specijalni', 'Za D < 0 trinom svuda ima znak broja a. Ako je a > 0, rešenje je ceo skup ℝ.', 'For D < 0 the trinomial has the sign of a everywhere. If a > 0, the solution is all of ℝ.'),
  C('Koje je rešenje nejednačine x² + x + 1 > 0?', 'What is the solution of x² + x + 1 > 0?',
    ['x ∈ ℝ', 'x ∈ ∅', 'x ∈ (−1, 1)', 'x ∈ (0, +∞)'], 0, 'specijalni', 'D = 1 − 4 = −3 < 0 i a > 0, pa je trinom pozitivan za svako x.', 'D = 1 − 4 = −3 < 0 and a > 0, so the trinomial is positive for every x.'),
  C('Koje je rešenje nejednačine x² − 6x + 9 ≤ 0?', 'What is the solution of x² − 6x + 9 ≤ 0?',
    ['x ∈ {3}', 'x ∈ ∅', 'x ∈ ℝ', 'x ∈ ℝ \\ {3}'], 0, 'specijalni', 'x² − 6x + 9 = (x − 3)², a kvadrat je nula samo za x = 3 i nikad nije negativan.', 'x² − 6x + 9 = (x − 3)², and a square is zero only for x = 3 and never negative.'),
  M('Šta važi za trinom ax² + bx + c ako je a > 0 i D > 0?', 'What is true for the trinomial ax² + bx + c if a > 0 and D > 0?',
    [['ima dve različite realne nule', 'it has two different real roots'], ['negativan je između nula', 'it is negative between the roots'], ['parabola je otvorena nadole', 'the parabola opens downwards'], ['pozitivan je za svako x', 'it is positive for every x']], [0, 1], 'parabola', 'Za a > 0 parabola je otvorena nagore; ispod x-ose je samo između nula.', 'For a > 0 the parabola opens upwards; it is below the x-axis only between the roots.'),
  N('Koliko celih brojeva zadovoljava nejednačinu x² − 5x + 4 < 0?', 'How many integers satisfy the inequality x² − 5x + 4 < 0?', '2', '', 'postupak', 'Nule su 1 i 4, rešenje je (1, 4), a u njemu su celi brojevi 2 i 3.', 'The roots are 1 and 4, the solution is (1, 4), and the integers in it are 2 and 3.', 0),
  C('Za koje vrednosti parametra m važi x² + mx + 4 > 0 za svako x?', 'For which values of the parameter m is x² + mx + 4 > 0 for every x?',
    ['m ∈ (−4, 4)', 'm ∈ [−4, 4]', 'm ∈ (−∞, −4) ∪ (4, +∞)', 'm ∈ (0, 4)'], 0, 'parametar', 'Treba a > 0 i D < 0: m² − 16 < 0, odnosno −4 < m < 4.', 'We need a > 0 and D < 0: m² − 16 < 0, that is −4 < m < 4.')
], [
  C('Koje je rešenje nejednačine −x² + 4x − 3 > 0?', 'What is the solution of −x² + 4x − 3 > 0?',
    ['x ∈ (1, 3)', 'x ∈ (−∞, 1) ∪ (3, +∞)', 'x ∈ [1, 3]', 'x ∈ ∅'], 0, 'postupak', 'Množenjem sa −1: x² − 4x + 3 < 0. Nule su 1 i 3, rešenje je između njih.', 'Multiplying by −1: x² − 4x + 3 < 0. The roots are 1 and 3, the solution lies between them.'),
  C('Koje je rešenje nejednačine 2x² − 3x − 2 ≥ 0?', 'What is the solution of 2x² − 3x − 2 ≥ 0?',
    ['x ∈ (−∞, −1/2] ∪ [2, +∞)', 'x ∈ [−1/2, 2]', 'x ∈ (−∞, −2] ∪ [1/2, +∞)', 'x ∈ [−2, 1/2]'], 0, 'primeri', 'D = 9 + 16 = 25, x = (3 ± 5)/4, pa su nule −1/2 i 2. Za a > 0 i ≥ uzimamo van nula, sa nulama.', 'D = 9 + 16 = 25, x = (3 ± 5)/4, so the roots are −1/2 and 2. For a > 0 and ≥ we take outside the roots, roots included.'),
  N('Kolika je diskriminanta trinoma 2x² − 3x − 2?', 'What is the discriminant of the trinomial 2x² − 3x − 2?', '25', '', 'parabola', 'D = b² − 4ac = 9 − 4 · 2 · (−2) = 9 + 16 = 25.', 'D = b² − 4ac = 9 − 4 · 2 · (−2) = 9 + 16 = 25.', 0),
  B('Kada nejednačinu pomnožimo negativnim brojem, znak nejednakosti se okreće.', 'When an inequality is multiplied by a negative number, the inequality sign flips.', true, 'postupak', 'Na primer, 2 < 3, ali −2 > −3.', 'For example, 2 < 3, but −2 > −3.'),
  C('Koje je rešenje nejednačine x² < 9?', 'What is the solution of x² < 9?',
    ['x ∈ (−3, 3)', 'x ∈ (−∞, 3)', 'x ∈ (3, +∞)', 'x ∈ (−∞, −3) ∪ (3, +∞)'], 0, 'greske', 'x² − 9 < 0, nule su −3 i 3, rešenje je između njih. Samo „x < 3” gubi uslov x > −3.', 'x² − 9 < 0, the roots are −3 and 3, the solution is between them. Writing only "x < 3" loses the condition x > −3.'),
  C('Koje je rešenje nejednačine x² > 3x?', 'What is the solution of x² > 3x?',
    ['x ∈ (−∞, 0) ∪ (3, +∞)', 'x ∈ (3, +∞)', 'x ∈ (0, 3)', 'x ∈ ℝ'], 0, 'greske', 'Ne deli se sa x. x² − 3x > 0, x(x − 3) > 0, nule su 0 i 3, a rešenje je van njih.', 'Do not divide by x. x² − 3x > 0, x(x − 3) > 0, the roots are 0 and 3, and the solution lies outside them.'),
  C('Koje je rešenje nejednačine (x − 3)/(x + 2) ≤ 0?', 'What is the solution of (x − 3)/(x + 2) ≤ 0?',
    ['x ∈ (−2, 3]', 'x ∈ [−2, 3]', 'x ∈ (−∞, −2) ∪ [3, +∞)', 'x ∈ [−2, 3)'], 0, 'znak', 'Brojilac i imenilac moraju biti suprotnog znaka ili brojilac nula. x = −2 je zabranjeno jer je imenilac tada nula.', 'Numerator and denominator must have opposite signs, or the numerator is zero. x = −2 is forbidden because the denominator is then zero.'),
  B('Broj x = −1 je rešenje nejednačine (x − 1)/(x + 1) ≥ 0.', 'The number x = −1 is a solution of (x − 1)/(x + 1) ≥ 0.', false, 'znak', 'Za x = −1 imenilac je nula, pa izraz nije definisan.', 'For x = −1 the denominator is zero, so the expression is not defined.'),
  C('Koje je rešenje nejednačine (2x − 1)/(x − 3) > 1?', 'What is the solution of (2x − 1)/(x − 3) > 1?',
    ['x ∈ (−∞, −2) ∪ (3, +∞)', 'x ∈ (−2, 3)', 'x ∈ (3, +∞)', 'x ∈ (−∞, 3)'], 0, 'primeri', 'Prebaci 1 levo: (2x − 1 − x + 3)/(x − 3) = (x + 2)/(x − 3) > 0. Isti znak brojioca i imenioca: van −2 i 3.', 'Move 1 to the left: (2x − 1 − x + 3)/(x − 3) = (x + 2)/(x − 3) > 0. Numerator and denominator have the same sign outside −2 and 3.'),
  N('Koji je najmanji ceo broj koji zadovoljava x² + x − 6 ≤ 0?', 'What is the smallest integer that satisfies x² + x − 6 ≤ 0?', '-3', '', 'primeri', 'Nule su −3 i 2, rešenje je [−3, 2], pa je najmanji ceo broj −3.', 'The roots are −3 and 2, the solution is [−3, 2], so the smallest integer is −3.', 0),
  N('Koji je najveći ceo broj koji zadovoljava x² − 2x − 15 < 0?', 'What is the largest integer that satisfies x² − 2x − 15 < 0?', '4', '', 'postupak', 'Nule su −3 i 5, rešenje je (−3, 5), a 5 nije uključeno. Najveći ceo broj je 4.', 'The roots are −3 and 5, the solution is (−3, 5), and 5 is not included. The largest integer is 4.', 0),
  N('Koliko celih brojeva zadovoljava x² − 9 ≤ 0?', 'How many integers satisfy x² − 9 ≤ 0?', '7', '', 'postupak', 'Rešenje je [−3, 3]: −3, −2, −1, 0, 1, 2, 3, ukupno 7.', 'The solution is [−3, 3]: −3, −2, −1, 0, 1, 2, 3, seven in total.', 0),
  C('Koji je domen funkcije f(x) = √(6 + x − x²)?', 'What is the domain of the function f(x) = √(6 + x − x²)?',
    ['[−2, 3]', '(−2, 3)', '(−∞, −2] ∪ [3, +∞)', '[−3, 2]'], 0, 'parametar', 'Potkorena veličina mora biti ≥ 0: x² − x − 6 ≤ 0, nule su −2 i 3.', 'The expression under the root must be ≥ 0: x² − x − 6 ≤ 0, the roots are −2 and 3.'),
  C('Koje je rešenje sistema x² − 4 ≥ 0 i x² − 2x − 8 < 0?', 'What is the solution of the system x² − 4 ≥ 0 and x² − 2x − 8 < 0?',
    ['x ∈ [2, 4)', 'x ∈ (−2, 4)', 'x ∈ [−2, 2]', 'x ∈ (−∞, −2] ∪ [2, 4)'], 0, 'parametar', 'Prva: (−∞, −2] ∪ [2, +∞). Druga: (−2, 4). Presek je [2, 4).', 'First: (−∞, −2] ∪ [2, +∞). Second: (−2, 4). The intersection is [2, 4).'),
  M('Koji brojevi su rešenja nejednačine x² − 2x − 3 ≤ 0?', 'Which numbers are solutions of x² − 2x − 3 ≤ 0?',
    ['−1', '0', '3', '4', '−2'], [0, 1, 2], 'postupak', 'Nule su −1 i 3, rešenje je [−1, 3], sa krajevima.', 'The roots are −1 and 3, the solution is [−1, 3], ends included.'),
  C('Trinom ax² + bx + c je negativan za svako x ako je:', 'The trinomial ax² + bx + c is negative for every x if:',
    [['a < 0 i D < 0', 'a < 0 and D < 0'], ['a > 0 i D < 0', 'a > 0 and D < 0'], ['a < 0 i D > 0', 'a < 0 and D > 0'], ['a > 0 i D = 0', 'a > 0 and D = 0']], 0, 'parametar', 'Parabola mora biti otvorena nadole i ne sme da dodirne x-osu.', 'The parabola must open downwards and must not touch the x-axis.'),
  C('Koje je rešenje nejednačine −x² + 2x − 1 < 0?', 'What is the solution of −x² + 2x − 1 < 0?',
    ['x ∈ ℝ \\ {1}', 'x ∈ ℝ', 'x ∈ ∅', 'x ∈ {1}'], 0, 'specijalni', '−x² + 2x − 1 = −(x − 1)². To je negativno za svako x osim x = 1, gde je nula.', '−x² + 2x − 1 = −(x − 1)². It is negative for every x except x = 1, where it is zero.'),
  B('Rešenje nejednačine x² ≥ 0 je ceo skup ℝ.', 'The solution of x² ≥ 0 is the whole set ℝ.', true, 'specijalni', 'Kvadrat realnog broja nikad nije negativan.', 'The square of a real number is never negative.'),
  C('Za koje m važi x² − 2mx + 9 > 0 za svako x?', 'For which m is x² − 2mx + 9 > 0 for every x?',
    ['m ∈ (−3, 3)', 'm ∈ [−3, 3]', 'm ∈ (−9, 9)', 'm ∈ (−∞, −3) ∪ (3, +∞)'], 0, 'parametar', 'a = 1 > 0, pa treba D = 4m² − 36 < 0, odnosno m² < 9.', 'a = 1 > 0, so we need D = 4m² − 36 < 0, that is m² < 9.')
]);

})();
