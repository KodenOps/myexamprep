import type { Question, StaticRow } from './types';
import { makeQuestion } from './helpers';
import { jambMathematicsRows } from './mathematics-jamb';
import { extraMathematicsQuestions } from './extra-mathematics';

const rows: StaticRow[] = [
  // Number & Numeration
  ['Number & Numeration', 'Express 3.45 × 10⁴ as a whole number.', '34,500', '3,450', '345,000', '30,450', '10⁴ = 10,000, so 3.45 × 10,000 = 34,500.'],
  ['Number & Numeration', 'Express 0.0067 in standard form.', '6.7 × 10⁻³', '6.7 × 10⁻²', '6.7 × 10⁻⁴', '67 × 10⁻³', 'Move the decimal point 3 places right: 0.0067 = 6.7 × 10⁻³.'],
  ['Number & Numeration', 'Find the LCM of 12 and 18.', '36', '6', '54', '72', '12 = 2² × 3 and 18 = 2 × 3², so LCM = 2² × 3² = 36.'],
  ['Number & Numeration', 'Find the HCF of 48 and 60.', '12', '6', '24', '4', 'Common factors are 1, 2, 3, 4, 6 and 12. The highest is 12.'],
  ['Number & Numeration', 'Convert 45₁₀ to base two.', '101101₂', '101011₂', '110101₂', '111001₂', '45 = 32 + 8 + 4 + 1 = 101101₂.'],
  ['Number & Numeration', 'Convert 25₁₀ to base eight.', '31₈', '25₈', '41₈', '13₈', '25 ÷ 8 = 3 remainder 1, so 25₁₀ = 31₈.'],
  ['Number & Numeration', 'How many factors does 36 have?', '9', '6', '8', '12', 'The factors are 1, 2, 3, 4, 6, 9, 12, 18 and 36: nine factors.'],
  ['Number & Numeration', 'If 23ₓ = 15₁₀, find x.', '6', '5', '7', '8', '2x + 3 = 15, so 2x = 12 and x = 6.'],

  // Fractions & Percentages
  ['Fractions & Percentages', 'A shirt costs ₦8,000. After a 15% discount, what is the new price?', '₦6,800', '₦1,200', '₦7,800', '₦6,200', '15% of ₦8,000 is ₦1,200. Subtract it: ₦8,000 − ₦1,200 = ₦6,800.'],
  ['Fractions & Percentages', 'A phone costs ₦25,000. After a 20% discount, what is the new price?', '₦20,000', '₦5,000', '₦23,000', '₦18,000', '20% of ₦25,000 is ₦5,000. The new price is ₦25,000 − ₦5,000 = ₦20,000.'],
  ['Fractions & Percentages', 'A bag costs ₦12,000. Its price increases by 25%. What is the new price?', '₦15,000', '₦3,000', '₦12,500', '₦13,500', '25% of ₦12,000 is ₦3,000. Add it: ₦12,000 + ₦3,000 = ₦15,000.'],
  ['Fractions & Percentages', 'If 3/5 of a number is 45, find the number.', '75', '27', '60', '90', 'Let the number be n. (3/5)n = 45, so n = 45 × 5/3 = 75.'],
  ['Fractions & Percentages', 'If 2/7 of a number is 18, find the number.', '63', '36', '56', '72', 'n = 18 × 7/2 = 63.'],
  ['Fractions & Percentages', 'Express 3/8 as a percentage.', '37.5%', '26.7%', '83.3%', '38.5%', '3/8 × 100% = 37.5%.'],

  // Indices & Logarithms
  ['Indices & Logarithms', 'Simplify: 2⁵ × 2³.', '2⁸', '2¹⁵', '4⁸', '2²', 'When multiplying powers with the same base, add the indices: 5 + 3 = 8.'],
  ['Indices & Logarithms', 'Simplify: (3⁴)².', '3⁸', '3⁶', '9⁶', '3¹⁶', 'When raising a power to a power, multiply the indices: 4 × 2 = 8.'],
  ['Indices & Logarithms', 'Evaluate: log₂ 32.', '5', '4', '6', '16', '2⁵ = 32, so log₂ 32 = 5.'],
  ['Indices & Logarithms', 'Evaluate: log₃ 81.', '4', '3', '5', '27', '3⁴ = 81, so log₃ 81 = 4.'],
  ['Indices & Logarithms', 'Solve for x: log₂ x = 6.', '64', '12', '32', '36', 'Rewrite in index form: x = 2⁶ = 64.'],
  ['Indices & Logarithms', 'Simplify: 5⁷ ÷ 5³.', '5⁴', '5¹⁰', '1⁴', '5²¹', 'When dividing powers with the same base, subtract the indices: 7 − 3 = 4.'],

  // Algebra
  ['Algebra', 'Expand (x + 3)(x + 4).', 'x² + 7x + 12', 'x² + 12x + 7', 'x² + 7x + 7', 'x² + 12', 'Multiply out: x² + 4x + 3x + 12 = x² + 7x + 12.'],
  ['Algebra', 'Expand (x + 2)(x + 5).', 'x² + 7x + 10', 'x² + 10x + 7', 'x² + 7x + 7', 'x² + 10', 'Multiply out: x² + 5x + 2x + 10 = x² + 7x + 10.'],
  ['Algebra', 'Factorise x² + 7x + 10.', '(x + 2)(x + 5)', '(x + 1)(x + 10)', '(x + 7)(x + 10)', '(x − 2)(x − 5)', 'Two numbers that multiply to 10 and add to 7 are 2 and 5.'],
  ['Algebra', 'Factorise x² + 9x + 18.', '(x + 3)(x + 6)', '(x + 2)(x + 9)', '(x + 1)(x + 18)', '(x − 3)(x − 6)', 'Two numbers that multiply to 18 and add to 9 are 3 and 6.'],
  ['Algebra', 'Solve for x: 4x + 7 = 31.', '6', '8', '9.5', '7', '4x = 31 − 7 = 24, so x = 6.'],
  ['Algebra', 'Solve for x: 5x − 8 = 27.', '7', '5', '6.2', '8', '5x = 27 + 8 = 35, so x = 7.'],

  // Equations & Inequalities
  ['Equations & Inequalities', 'Solve x + y = 11 and x − y = 3. Find x.', '7', '4', '8', '5', 'Add the equations: 2x = 14, so x = 7. (Then y = 4.)'],
  ['Equations & Inequalities', 'Solve x + y = 14 and x − y = 4. Find y.', '5', '9', '6', '4', 'Add the equations: 2x = 18, so x = 9. Then y = 14 − 9 = 5.'],
  ['Equations & Inequalities', 'What is the sum of the roots of x² − 7x + 12 = 0?', '7', '12', '−7', '5', 'For ax² + bx + c = 0, the sum of roots is −b/a = 7. (The roots are 3 and 4.)'],
  ['Equations & Inequalities', 'What is the product of the roots of x² − 9x + 14 = 0?', '14', '9', '−14', '7', 'The product of roots is c/a = 14. (The roots are 2 and 7.)'],
  ['Equations & Inequalities', 'Solve the inequality: 3x − 4 < 11.', 'x < 5', 'x > 5', 'x < 7', 'x > 3', '3x < 15, so x < 5.'],
  ['Equations & Inequalities', 'Solve the inequality: 2x + 5 > 13.', 'x > 4', 'x < 4', 'x > 9', 'x < 9', '2x > 8, so x > 4.'],

  // Sequences & Series
  ['Sequences & Series', 'The first term of an AP is 4 and the common difference is 3. Find the 10th term.', '31', '30', '34', '27', 'Tₙ = a + (n − 1)d = 4 + 9 × 3 = 31.'],
  ['Sequences & Series', 'The first term of an AP is 7 and the common difference is 5. Find the 8th term.', '42', '40', '47', '35', 'T₈ = 7 + 7 × 5 = 42.'],
  ['Sequences & Series', 'Find the sum of the first 10 terms of the AP 2, 5, 8, ...', '155', '145', '150', '160', 'a = 2, d = 3. S₁₀ = 10/2 × [2(2) + 9(3)] = 5 × 31 = 155.'],
  ['Sequences & Series', 'Find the sum of the first 6 terms of the AP 3, 7, 11, ...', '78', '72', '84', '90', 'a = 3, d = 4. S₆ = 6/2 × [2(3) + 5(4)] = 3 × 26 = 78.'],
  ['Sequences & Series', 'The first term of a GP is 2 and the common ratio is 3. Find the 5th term.', '162', '54', '96', '243', 'Tₙ = arⁿ⁻¹, so T₅ = 2 × 3⁴ = 2 × 81 = 162.'],

  // Geometry & Mensuration
  ['Geometry & Mensuration', 'Find the area of a circle with radius 7 cm. (Take π = 22/7)', '154 cm²', '44 cm²', '308 cm²', '49 cm²', 'Area = πr² = 22/7 × 7 × 7 = 154 cm².', '/questions/circle-radius.svg', 'A circle with a radius of 7 cm drawn from the centre to the edge.'],
  ['Geometry & Mensuration', 'Find the perimeter of a rectangle that is 12 cm long and 5 cm wide.', '34 cm', '60 cm', '17 cm', '30 cm', 'Perimeter = 2(l + w) = 2(12 + 5) = 34 cm. (60 cm² is the area.)'],
  ['Geometry & Mensuration', 'Find the volume of a cylinder with radius 7 cm and height 10 cm. (Take π = 22/7)', '1,540 cm³', '440 cm³', '220 cm³', '154 cm³', 'Volume = πr²h = 22/7 × 7 × 7 × 10 = 1,540 cm³.'],
  ['Geometry & Mensuration', 'Two angles of a triangle are 48° and 67°. Find the third angle.', '65°', '55°', '75°', '115°', 'Angles in a triangle add to 180°: 180° − (48° + 67°) = 65°.'],
  ['Geometry & Mensuration', 'Find the area of a trapezium with parallel sides 8 cm and 12 cm and height 5 cm.', '50 cm²', '100 cm²', '40 cm²', '60 cm²', 'Area = ½(a + b)h = ½(8 + 12)(5) = 50 cm².'],
  ['Geometry & Mensuration', 'What is the sum of the interior angles of a hexagon?', '720°', '540°', '900°', '360°', 'Sum = (n − 2) × 180° = (6 − 2) × 180° = 720°.'],

  // Trigonometry
  ['Trigonometry', 'What is the value of sin 30°?', '1/2', '√3/2', '1', '1/√2', 'From the special angles table, sin 30° = 1/2.'],
  ['Trigonometry', 'What is the value of cos 60°?', '1/2', '√3/2', '1', '0', 'From the special angles table, cos 60° = 1/2.'],
  ['Trigonometry', 'What is the value of tan 45°?', '1', '0', '1/2', '√3', 'sin 45° = cos 45°, so tan 45° = 1.'],
  ['Trigonometry', 'What is the value of sin 90°?', '1', '0', '1/2', '√3/2', 'At 90°, the sine ratio reaches its maximum value of 1.'],
  ['Trigonometry', 'What is the value of cos 0°?', '1', '0', '1/2', '−1', 'At 0°, the cosine ratio is 1 and the sine ratio is 0.'],
  ['Trigonometry', 'What is the value of sin 60°?', '√3/2', '1/2', '1', '0', 'From the special angles table, sin 60° = √3/2.'],

  // Coordinate Geometry
  ['Coordinate Geometry', 'Find the distance between A(1, 2) and B(4, 6).', '5', '7', '3', '25', 'd = √[(4 − 1)² + (6 − 2)²] = √(9 + 16) = √25 = 5.'],
  ['Coordinate Geometry', 'Find the distance between P(2, 3) and Q(10, 9).', '10', '14', '8', '100', 'd = √[(10 − 2)² + (9 − 3)²] = √(64 + 36) = √100 = 10.'],
  ['Coordinate Geometry', 'Find the midpoint of the line segment joining (2, 4) and (8, 10).', '(5, 7)', '(6, 7)', '(4, 5)', '(10, 14)', 'Midpoint = ((2 + 8)/2, (4 + 10)/2) = (5, 7).'],
  ['Coordinate Geometry', 'Find the gradient of the line joining (1, 2) and (5, 10).', '2', '8', '1/2', '4', 'Gradient = (10 − 2)/(5 − 1) = 8/4 = 2.'],
  ['Coordinate Geometry', 'Find the equation of the line with gradient 3 that passes through (0, 2).', 'y = 3x + 2', 'y = 2x + 3', 'y = 3x − 2', 'y = x + 6', 'Using y = mx + c with m = 3 and c = 2 gives y = 3x + 2.'],

  // Calculus
  ['Calculus', 'Differentiate y = 4x³ with respect to x.', '12x²', '4x²', '12x³', '3x²', 'Multiply by the power and reduce it by 1: 4 × 3x² = 12x².'],
  ['Calculus', 'Differentiate y = 7x² with respect to x.', '14x', '7x', '14x²', '2x', 'dy/dx = 2 × 7x = 14x.'],
  ['Calculus', 'Evaluate ∫₀² 3x² dx.', '8', '12', '6', '24', '∫3x² dx = x³. From 0 to 2: 2³ − 0³ = 8.'],
  ['Calculus', 'Evaluate ∫₀³ 2x dx.', '9', '6', '18', '12', '∫2x dx = x². From 0 to 3: 3² − 0² = 9.'],
  ['Calculus', 'If y = x² + 5x, find dy/dx at x = 3.', '11', '6', '14', '8', 'dy/dx = 2x + 5. At x = 3: 6 + 5 = 11.'],

  // Statistics
  ['Statistics', 'Find the mean of 4, 7, 9, 12 and 18.', '10', '9', '12', '8', 'Sum = 50. Mean = 50/5 = 10.'],
  ['Statistics', 'Find the mean of 6, 8, 10, 14 and 12.', '10', '9', '11', '12', 'Sum = 50. Mean = 50/5 = 10.'],
  ['Statistics', 'Find the median of 3, 8, 5, 12 and 7.', '7', '8', '5', '12', 'Arrange in order: 3, 5, 7, 8, 12. The middle value is 7.'],
  ['Statistics', 'Find the median of 15, 9, 22, 11 and 18.', '15', '11', '18', '9', 'Arrange in order: 9, 11, 15, 18, 22. The middle value is 15.'],
  ['Statistics', 'Find the mode of 2, 4, 4, 6, 7, 4 and 9.', '4', '6', '7', '2', 'The mode is the most frequent value. 4 appears three times.'],

  // Probability
  ['Probability', 'A fair die is rolled once. What is the probability of getting a 4?', '1/6', '1/3', '1/2', '2/3', 'There is one favourable outcome out of six equally likely outcomes.'],
  ['Probability', 'A fair die is rolled once. What is the probability of getting an even number?', '1/2', '1/3', '2/3', '1/6', 'Even outcomes are 2, 4 and 6: 3 out of 6, so 1/2.'],
  ['Probability', 'A fair coin is tossed once. What is the probability of getting a head?', '1/2', '1', '0', '1/4', 'One favourable outcome out of two equally likely outcomes.'],
  ['Probability', 'A bag contains 3 red balls and 5 blue balls. One ball is picked at random. What is the probability that it is red?', '3/8', '5/8', '3/5', '1/3', 'There are 8 balls in total and 3 are red, so the probability is 3/8.'],
  ['Probability', 'A bag contains 4 white balls and 6 black balls. One ball is picked at random. What is the probability that it is black?', '3/5', '2/5', '2/3', '1/2', 'There are 10 balls in total and 6 are black: 6/10 = 3/5.'],

  // Diagram questions. Keep new rows at the end so the IDs of existing questions do not change.
  ['Trigonometry', 'In the right-angled triangle shown, angle θ is 30° and the hypotenuse is 10 cm. Find the length of the side opposite θ (x).', '5 cm', '5√3 cm', '10√3 cm', '8.66 cm', 'sin θ = opposite / hypotenuse, so sin 30° = x / 10. Then x = 10 × 1/2 = 5 cm.', '/questions/trig-right-triangle.svg', 'A right-angled triangle with angle theta of 30 degrees, a hypotenuse of 10 cm and the side opposite theta marked x.'],

  // JAMB past-paper rows. Keep these last so earlier question IDs do not change.
  ...jambMathematicsRows,
];

export const mathematicsQuestions: Question[] = [
  ...rows.map(([topic, prompt, correct, w1, w2, w3, explanation, image, imageAlt], index) =>
    makeQuestion(
      'mathematics',
      `math-${String(index + 1).padStart(2, '0')}`,
      topic,
      prompt,
      correct,
      [w1, w2, w3],
      explanation,
      image,
      imageAlt,
    ),
  ),
  ...extraMathematicsQuestions,
];
