import { Lesson } from '../types';

export const C_LESSONS: Lesson[] = [
  {
    id: 'c-intro',
    language: 'c',
    order: 1,
    title: 'Introduction to C',
    subtitle: 'Compilation, preprocessor headers, printf, and the main function.',
    estimatedMinutes: 9,
    difficulty: 'Beginner',
    xpReward: 15,
    explanation: [
      'C is a foundational procedural systems programming language. It compiles directly into fast machine instructions and gives programmers close control over memory and hardware.',
      'To print output in C, we include the standard input/output header <stdio.h> and start execution inside int main(void), returning 0 to signal successful completion to the operating system.',
    ],
    concepts: [
      {
        title: '#include <stdio.h>',
        detail: 'Imports declarations for printf and scanf before compilation.',
      },
      {
        title: 'return 0;',
        detail: 'Exit status 0 indicates the program completed without errors.',
      },
    ],
    syntaxExample: {
      label: 'Minimal C program',
      code: `#include <stdio.h>

int main(void) {
    printf("Hello, C!\\n");
    return 0;
}`,
    },
    codeExample: {
      title: 'Formatted Output with printf',
      code: `#include <stdio.h>

int main(void) {
    int year = 1972;
    printf("Welcome to CODEARENA!\\n");
    printf("C was created around %d.\\n", year);
    return 0;
}`,
      expectedOutput: `Welcome to CODEARENA!
C was created around 1972.`,
    },
    commonMistakes: [
      'Forgetting \\n inside printf, causing multiple outputs to run onto one line.',
      'Omitting a semicolon after printf(...) or return 0.',
    ],
    notes: [
      'Format specifiers tell printf how to interpret values: %d for int, %f for float/double, %c for char, %s for strings.',
    ],
    quiz: [
      {
        id: 'c-intro-q1',
        prompt: 'Which header file provides `printf` and `scanf` in C?',
        options: ['<stdlib.h>', '<stdio.h>', '<string.h>', '<math.h>'],
        correctIndex: 1,
        explanation: '<stdio.h> stands for Standard Input/Output header and declares printf and scanf.',
      },
    ],
  },
  {
    id: 'c-variables',
    language: 'c',
    order: 2,
    title: 'Data Types, Operators & I/O',
    subtitle: 'Primitive types, sizeof, format specifiers, and arithmetic.',
    estimatedMinutes: 10,
    difficulty: 'Beginner',
    xpReward: 15,
    explanation: [
      'C provides compact primitive types mapped directly to hardware representations: int, float, double, and char. Notice C does not have a built-in String type; text is represented as null-terminated char arrays.',
      'The sizeof operator tells you exactly how many bytes a type occupies on your target architecture.',
    ],
    concepts: [
      {
        title: 'Format Specifiers',
        detail: '%d prints int, %.2f prints a float/double rounded to 2 decimals, and %zu prints sizeof results.',
      },
      {
        title: 'Type Casting',
        detail: '(double)a / b converts a to double before dividing so fractional precision is preserved.',
      },
    ],
    syntaxExample: {
      label: 'C variable declarations',
      code: `int count = 5;
double rate = 98.5;
char tier = 'S';`,
    },
    codeExample: {
      title: 'Precision Division in C',
      code: `#include <stdio.h>

int main(void) {
    int solved = 7;
    int total = 8;
    double accuracy = ((double)solved / total) * 100.0;

    printf("Solved: %d / %d\\n", solved, total);
    printf("Accuracy: %.2f%%\\n", accuracy);
    return 0;
}`,
      expectedOutput: `Solved: 7 / 8
Accuracy: 87.50%`,
    },
    commonMistakes: [
      'Using %d to print a double, which causes undefined output.',
      'Forgetting & before a scalar variable in scanf("%d", &num).',
    ],
    notes: [
      'Use %% inside printf when you want to display a literal percent sign.',
    ],
    quiz: [
      {
        id: 'c-var-q1',
        prompt: 'Which printf specifier prints a double formatted to two decimal places?',
        options: ['%2d', '%.2f', '%s', '%c'],
        correctIndex: 1,
        explanation: '%.2f formats floating-point values with 2 digits after the decimal point.',
      },
    ],
  },
  {
    id: 'c-control',
    language: 'c',
    order: 3,
    title: 'Control Flow & Loops',
    subtitle: 'if-else, switch, for, while, and do-while in C.',
    estimatedMinutes: 11,
    difficulty: 'Beginner',
    xpReward: 20,
    explanation: [
      'In C, any non-zero integer evaluates to true and 0 evaluates to false. C supports if-else, switch statements for discrete integer/char cases, and three loop constructs: for, while, and do-while.',
      'A do-while loop checks its condition after the body runs, guaranteeing at least one execution.',
    ],
    concepts: [
      {
        title: 'switch & break',
        detail: 'Always include break at the end of each case unless intentional fall-through is desired.',
      },
      {
        title: 'Zero vs Non-Zero Truthiness',
        detail: 'Modern C includes <stdbool.h> for bool, true, and false.',
      },
    ],
    syntaxExample: {
      label: 'for loop in C',
      code: `for (int i = 0; i < 5; i++) {
    printf("%d ", i);
}`,
    },
    codeExample: {
      title: 'Factorial with a for Loop',
      code: `#include <stdio.h>

int main(void) {
    int n = 5;
    int fact = 1;
    for (int i = 1; i <= n; i++) {
        fact *= i;
    }
    printf("%d! = %d\\n", n, fact);
    return 0;
}`,
      expectedOutput: `5! = 120`,
    },
    commonMistakes: [
      'Writing if (x = 5) instead of if (x == 5), which assigns 5 and always evaluates true.',
      'Forgetting break inside a switch case.',
    ],
    notes: [
      'Always initialize accumulator variables like sum = 0 or fact = 1; uninitialized local variables in C hold garbage values.',
    ],
    quiz: [
      {
        id: 'c-ctrl-q1',
        prompt: 'Which loop always executes its body at least once before checking its condition?',
        options: ['for loop', 'while loop', 'do-while loop', 'range loop'],
        correctIndex: 2,
        explanation: 'A do-while loop evaluates its condition at the bottom of the loop.',
      },
    ],
  },
  {
    id: 'c-arrays-pointers',
    language: 'c',
    order: 4,
    title: 'Arrays and Pointers Introduction',
    subtitle: 'Memory addresses, pointer dereferencing, and array traversal.',
    estimatedMinutes: 14,
    difficulty: 'Intermediate',
    xpReward: 25,
    explanation: [
      'A pointer is a variable that stores the memory address of another variable. Use the address-of operator (&) to get an address, and the dereference operator (*) to read or modify the value stored at that address.',
      'In C, an array name decays to a pointer to its first element (&arr[0]), which is why passing an array to a function passes its base address efficiently without copying all elements.',
    ],
    concepts: [
      {
        title: '& (Address-Of)',
        detail: '&x produces the memory address where variable x lives.',
      },
      {
        title: '* (Dereference)',
        detail: '*ptr accesses the value stored at the address inside ptr.',
      },
    ],
    syntaxExample: {
      label: 'Declaring and using a pointer',
      code: `int value = 25;
int *ptr = &value;
*ptr = 30;  // updates value to 30`,
    },
    codeExample: {
      title: 'Swapping Two Numbers via Pointers',
      code: `#include <stdio.h>

void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main(void) {
    int x = 10, y = 20;
    swap(&x, &y);
    printf("x = %d, y = %d\\n", x, y);
    return 0;
}`,
      expectedOutput: `x = 20, y = 10`,
    },
    commonMistakes: [
      'Dereferencing an uninitialized or NULL pointer, causing a segmentation fault.',
      'Confusing int *p (declaration) with *p (dereference expression).',
    ],
    notes: [
      'Initialize pointers to NULL when they do not yet point to a valid variable.',
    ],
    quiz: [
      {
        id: 'c-ptr-q1',
        prompt: 'What does the `&` operator do when applied to a variable `x` in C?',
        options: [
          'Doubles the value of x',
          'Returns the memory address of x',
          'Deletes x from memory',
          'Dereferences x',
        ],
        correctIndex: 1,
        explanation: 'The unary & operator returns the memory address of its operand.',
      },
    ],
  },
];

export const CPP_LESSONS: Lesson[] = [
  {
    id: 'cpp-intro',
    language: 'cpp',
    order: 1,
    title: 'Introduction to C++',
    subtitle: 'Streams (cout/cin), headers, and modern C++ program structure.',
    estimatedMinutes: 8,
    difficulty: 'Beginner',
    xpReward: 15,
    explanation: [
      'C++ builds on C by adding object-oriented programming, templates, and the Standard Template Library (STL) while preserving zero-overhead performance.',
      'For console I/O, C++ uses type-safe streams from <iostream>: std::cout with the insertion operator (<<) to print, and std::cin with (>>) to read input.',
    ],
    concepts: [
      {
        title: 'std::cout & std::endl',
        detail: 'std::cout sends formatted data to standard output; "\\n" or std::endl ends the line.',
      },
      {
        title: 'Namespaces',
        detail: 'Standard library symbols live inside the std namespace (e.g., std::string, std::vector).',
      },
    ],
    syntaxExample: {
      label: 'Basic C++ stream output',
      code: `#include <iostream>

int main() {
    std::cout << "Hello, C++!" << "\\n";
    return 0;
}`,
    },
    codeExample: {
      title: 'Variables & Streams in C++',
      code: `#include <iostream>
#include <string>

int main() {
    std::string arena = "CODEARENA";
    int level = 1;
    std::cout << arena << " — Level " << level << "\\n";
    return 0;
}`,
      expectedOutput: `CODEARENA — Level 1`,
    },
    commonMistakes: [
      'Reversing stream arrows: cout uses <<, while cin uses >>.',
      'Forgetting #include <string> when using std::string.',
    ],
    notes: [
      'Prefer "\\n" over std::endl inside tight loops so the output buffer is not flushed unnecessarily on every iteration.',
    ],
    quiz: [
      {
        id: 'cpp-intro-q1',
        prompt: 'Which header provides `std::cout` and `std::cin` in C++?',
        options: ['<stdio.h>', '<iostream>', '<vector>', '<sstream>'],
        correctIndex: 1,
        explanation: '<iostream> defines the standard input/output stream objects std::cin and std::cout.',
      },
    ],
  },
  {
    id: 'cpp-types-control',
    language: 'cpp',
    order: 2,
    title: 'Types, References & Control Flow',
    subtitle: 'auto type deduction, references (&), and range-based loops.',
    estimatedMinutes: 10,
    difficulty: 'Beginner',
    xpReward: 15,
    explanation: [
      'Modern C++ keeps strong static typing while offering conveniences like bool, std::string, references (T&), and auto type deduction.',
      'A reference in C++ is an alias for an existing variable—it cannot be null and lets functions modify caller arguments cleanly without pointer syntax.',
    ],
    concepts: [
      {
        title: 'Pass by Reference (int& x)',
        detail: 'Avoids copying large objects and lets a function update the original variable directly.',
      },
      {
        title: 'const Reference (const std::string&)',
        detail: 'Reads large inputs without copying while guaranteeing the function will not modify them.',
      },
    ],
    syntaxExample: {
      label: 'Reference parameter example',
      code: `void increment(int& value) {
    value += 1;
}`,
    },
    codeExample: {
      title: 'Range-Based Loop and Reference Update',
      code: `#include <iostream>

void doubleScore(int& score) {
    score *= 2;
}

int main() {
    int xp = 35;
    doubleScore(xp);
    std::cout << "Updated XP: " << xp << "\\n";
    return 0;
}`,
      expectedOutput: `Updated XP: 70`,
    },
    commonMistakes: [
      'Returning a reference to a local variable inside a function (dangling reference).',
    ],
    notes: [
      'Prefer const references when passing std::string or std::vector into read-only helper functions.',
    ],
    quiz: [
      {
        id: 'cpp-ref-q1',
        prompt: 'Why is `const std::string&` preferred over `std::string` for read-only function parameters?',
        options: [
          'It allows modifying the caller string',
          'It avoids copying the string while preventing accidental modification',
          'It converts the string to an integer',
          'It allocates heap memory automatically',
        ],
        correctIndex: 1,
        explanation: 'Passing by const reference avoids a copy and enforces read-only safety.',
      },
    ],
  },
  {
    id: 'cpp-vectors-stl',
    language: 'cpp',
    order: 3,
    title: 'STL Vectors & Algorithms',
    subtitle: 'Dynamic arrays with std::vector, push_back, and std::sort.',
    estimatedMinutes: 12,
    difficulty: 'Beginner',
    xpReward: 20,
    explanation: [
      'std::vector from <vector> is the workhorse dynamic array of C++. It grows automatically as elements are added with push_back, knows its own .size(), and manages its own memory safely.',
      'Combining std::vector with <algorithm> utilities like std::sort(v.begin(), v.end()) lets you write concise, high-speed algorithmic code.',
    ],
    concepts: [
      {
        title: 'Dynamic Sizing',
        detail: 'push_back appends in amortized O(1) time; size() returns element count.',
      },
      {
        title: 'Iterators begin() / end()',
        detail: 'Algorithms like std::sort operate on half-open ranges [begin(), end()).',
      },
    ],
    syntaxExample: {
      label: 'Vector initialization and sort',
      code: `#include <vector>
#include <algorithm>

std::vector<int> nums = {40, 10, 30, 20};
std::sort(nums.begin(), nums.end());`,
    },
    codeExample: {
      title: 'Sorting and Printing a Vector',
      code: `#include <iostream>
#include <vector>
#include <algorithm>

int main() {
    std::vector<int> scores = {88, 95, 72, 91};
    scores.push_back(84);
    std::sort(scores.begin(), scores.end());

    for (int s : scores) {
        std::cout << s << " ";
    }
    std::cout << "\\n";
    return 0;
}`,
      expectedOutput: `72 84 88 91 95 `,
    },
    commonMistakes: [
      'Accessing out-of-bounds indices with v[i] instead of checking i < v.size() (use v.at(i) for bounds-checked access).',
    ],
    notes: [
      'std::sort runs in O(N log N) worst-case time.',
    ],
    quiz: [
      {
        id: 'cpp-vec-q1',
        prompt: 'What is the time complexity guarantee of `std::sort` in C++?',
        options: ['O(n^2)', 'O(n log n)', 'O(n)', 'O(log n)'],
        correctIndex: 1,
        explanation: 'The C++ standard requires std::sort to run in O(N log N) comparisons.',
      },
    ],
  },
  {
    id: 'cpp-oop',
    language: 'cpp',
    order: 4,
    title: 'Classes and Constructors in C++',
    subtitle: 'Encapsulating state and behavior using class, public/private, and member initializer lists.',
    estimatedMinutes: 13,
    difficulty: 'Intermediate',
    xpReward: 25,
    explanation: [
      'A C++ class bundles data members and member functions together. Members are private by default in a class, enforcing encapsulation until explicitly exposed under public:.',
      'Constructors initialize objects when created, ideally using member initializer lists for efficiency.',
    ],
    concepts: [
      {
        title: 'Access Specifiers',
        detail: 'private hides internal fields; public exposes safe methods and constructors.',
      },
      {
        title: 'Initializer List',
        detail: 'Student(std::string n, int x) : name(n), xp(x) {} initializes fields directly.',
      },
    ],
    syntaxExample: {
      label: 'Simple C++ class',
      code: `class Badge {
private:
    std::string title;
public:
    Badge(std::string t) : title(t) {}
    std::string getTitle() const { return title; }
};`,
    },
    codeExample: {
      title: 'Learner Profile Class',
      code: `#include <iostream>
#include <string>

class Learner {
private:
    std::string name;
    int xp;

public:
    Learner(std::string n, int startXp) : name(n), xp(startXp) {}

    void addXp(int amount) {
        if (amount > 0) xp += amount;
    }

    void printSummary() const {
        std::cout << name << ": " << xp << " XP\\n";
    }
};

int main() {
    Learner l("Riya", 100);
    l.addXp(50);
    l.printSummary();
    return 0;
}`,
      expectedOutput: `Riya: 150 XP`,
    },
    commonMistakes: [
      'Forgetting the semicolon after the closing brace } of a class definition.',
    ],
    notes: [
      'Marking read-only member functions as const lets them be called on const object references.',
    ],
    quiz: [
      {
        id: 'cpp-oop-q1',
        prompt: 'What is the default access level for members inside a C++ `class`?',
        options: ['public', 'protected', 'private', 'static'],
        correctIndex: 2,
        explanation: 'Members of a class are private by default (whereas members of a struct are public by default).',
      },
    ],
  },
];

export const JS_LESSONS: Lesson[] = [
  {
    id: 'js-intro',
    language: 'javascript',
    order: 1,
    title: 'Introduction to JavaScript',
    subtitle: 'let vs const, template literals, and strict equality (===).',
    estimatedMinutes: 8,
    difficulty: 'Beginner',
    xpReward: 15,
    explanation: [
      'JavaScript is the programming language of the web browser and also runs on servers via Node.js. It is dynamically typed and event-driven.',
      'Modern JavaScript (ES6+) uses const for bindings that should not be reassigned and let for variables that change. Always avoid var in new code because of function-scoping quirks.',
    ],
    concepts: [
      {
        title: 'const by Default',
        detail: 'Use const unless you specifically need to reassign the variable later with let.',
      },
      {
        title: 'Strict Equality (===)',
        detail: '=== checks both value and type without unexpected type coercion (unlike ==).',
      },
    ],
    syntaxExample: {
      label: 'Modern variable declarations',
      code: `const platform = "CODEARENA";
let streak = 1;
streak += 1;
console.log(\`\${platform} streak: \${streak}\`);`,
    },
    codeExample: {
      title: 'Strict Equality vs Loose Equality',
      code: `const num = 5;
const text = "5";

console.log("5 === '5':", num === text);
console.log("5 == '5':", num == text);
console.log(\`Active Track: JavaScript\`);`,
      expectedOutput: `5 === '5': false
5 == '5': true
Active Track: JavaScript`,
    },
    commonMistakes: [
      'Using == instead of ===, leading to surprising coercions like "" == 0 being true.',
      'Trying to reassign a const variable.',
    ],
    notes: [
      'const prevents reassigning the variable reference, though properties inside a const object or array can still be mutated.',
    ],
    quiz: [
      {
        id: 'js-intro-q1',
        prompt: 'What does `10 === "10"` evaluate to in JavaScript?',
        options: ['true', 'false', 'undefined', 'SyntaxError'],
        correctIndex: 1,
        explanation: 'Strict equality (===) returns false because number and string are different types.',
      },
    ],
    codingPrompt: {
      title: 'Experiment with Template Literals',
      instruction: 'Edit the variables and run the snippet directly in the browser sandbox.',
      starterCode: `const language = "JavaScript";
let lessonsDone = 1;
console.log(\`Practicing \${language} (lesson \${lessonsDone})\`);`,
    },
  },
  {
    id: 'js-control-functions',
    language: 'javascript',
    order: 2,
    title: 'Functions, Arrow Syntax & Control Flow',
    subtitle: 'Writing concise functions, default parameters, and conditionals.',
    estimatedMinutes: 10,
    difficulty: 'Beginner',
    xpReward: 15,
    explanation: [
      'Functions are first-class values in JavaScript—you can store them in variables, pass them as arguments, and return them from other functions.',
      'Arrow functions ((a, b) => a + b) offer a concise syntax especially useful for array callbacks like map and filter.',
    ],
    concepts: [
      {
        title: 'Arrow Functions',
        detail: 'const square = (n) => n * n; implicitly returns n * n when braces are omitted.',
      },
      {
        title: 'Truthy & Falsy',
        detail: 'false, 0, "", null, undefined, and NaN are falsy; all other values are truthy.',
      },
    ],
    syntaxExample: {
      label: 'Function declaration vs arrow function',
      code: `function greet(name = "Learner") {
  return \`Hello, \${name}\`;
}

const double = (x) => x * 2;`,
    },
    codeExample: {
      title: 'XP Multiplier Function',
      code: `const calculateXp = (baseXp, isStreakActive = false) => {
  if (baseXp <= 0) return 0;
  return isStreakActive ? baseXp + 15 : baseXp;
};

console.log("Standard:", calculateXp(40, false));
console.log("With Streak:", calculateXp(40, true));`,
      expectedOutput: `Standard: 40
With Streak: 55`,
    },
    commonMistakes: [
      'Using curly braces in an arrow function without an explicit return statement: (x) => { x * 2 } returns undefined.',
    ],
    notes: [
      'Use nullish coalescing (val ?? fallback) when you only want to fall back on null or undefined, preserving 0 or "".',
    ],
    quiz: [
      {
        id: 'js-fn-q1',
        prompt: 'What does `((x) => { x + 1 })(5)` return?',
        options: ['6', '5', 'undefined', 'NaN'],
        correctIndex: 2,
        explanation: 'Because curly braces { } are used without a `return` keyword, the function returns undefined.',
      },
    ],
  },
  {
    id: 'js-arrays-methods',
    language: 'javascript',
    order: 3,
    title: 'Arrays and Functional Methods',
    subtitle: 'Transforming and filtering data with map, filter, and reduce.',
    estimatedMinutes: 12,
    difficulty: 'Beginner',
    xpReward: 20,
    explanation: [
      'JavaScript arrays include built-in higher-order methods that let you express data transformations cleanly without mutating the original array.',
      'map transforms each element, filter keeps elements matching a predicate, and reduce combines all elements into a single summary value.',
    ],
    concepts: [
      {
        title: 'Array.prototype.map',
        detail: 'Creates a new array of the exact same length with transformed items.',
      },
      {
        title: 'Array.prototype.filter',
        detail: 'Creates a new array containing only items where the callback returns true.',
      },
      {
        title: 'Array.prototype.reduce',
        detail: 'Accumulates elements into a sum, count, or object starting from an initial accumulator.',
      },
    ],
    syntaxExample: {
      label: 'Chaining filter and map',
      code: `const scores = [55, 82, 91, 64];
const passed = scores.filter((s) => s >= 70);
const doubled = passed.map((s) => s * 2);`,
    },
    codeExample: {
      title: 'Filtering and Summing Scores',
      code: `const attempts = [45, 80, 92, 68, 85];
const passing = attempts.filter((score) => score >= 70);
const totalPassing = passing.reduce((sum, score) => sum + score, 0);

console.log("Passing count:", passing.length);
console.log("Total passing score:", totalPassing);`,
      expectedOutput: `Passing count: 3
Total passing score: 257`,
    },
    commonMistakes: [
      'Calling arr.sort() on numbers without a comparator: [10, 2].sort() sorts lexicographically to [10, 2]! Always pass (a, b) => a - b.',
    ],
    notes: [
      'Remember Array.sort mutates the original array in place unless you clone it first with [...arr].sort(...).',
    ],
    quiz: [
      {
        id: 'js-arr-q1',
        prompt: 'What does `[10, 2, 30].sort()` return in JavaScript without a comparator function?',
        options: ['[2, 10, 30]', '[10, 2, 30]', '[30, 10, 2]', 'TypeError'],
        correctIndex: 1,
        explanation: 'Default Array.prototype.sort converts elements to strings and sorts UTF-16 lexicographically: "10" < "2" < "30".',
      },
    ],
    codingPrompt: {
      title: 'Filter & Sum Even Numbers',
      instruction: 'Use .filter() and .reduce() to sum only the even scores.',
      starterCode: `const nums = [11, 24, 35, 42, 18];
const evens = nums.filter((n) => n % 2 === 0);
const sum = evens.reduce((acc, n) => acc + n, 0);
console.log("Evens:", evens);
console.log("Sum:", sum);`,
    },
  },
  {
    id: 'js-objects-async',
    language: 'javascript',
    order: 4,
    title: 'Objects, Destructuring & Async Basics',
    subtitle: 'Working with key-value objects, spread syntax, and Promises.',
    estimatedMinutes: 13,
    difficulty: 'Intermediate',
    xpReward: 25,
    explanation: [
      'JavaScript objects store structured key-value properties. Destructuring lets you extract properties concisely into variables, while spread syntax (...) creates shallow copies cleanly.',
      'Asynchronous operations like network requests return Promises, which you handle cleanly with async and await inside try/catch blocks.',
    ],
    concepts: [
      {
        title: 'Object Destructuring',
        detail: 'const { name, xp } = learner; extracts matching properties directly.',
      },
      {
        title: 'async / await',
        detail: 'await pauses inside an async function until a Promise resolves without blocking the UI thread.',
      },
    ],
    syntaxExample: {
      label: 'Destructuring and spread copy',
      code: `const user = { name: "Sam", rank: "Novice" };
const { name } = user;
const updated = { ...user, rank: "Apprentice" };`,
    },
    codeExample: {
      title: 'Immutable Object Update',
      code: `const profile = { name: "Kiran", xp: 120, track: "JS" };
const nextProfile = { ...profile, xp: profile.xp + 50 };
const { name, xp } = nextProfile;

console.log(\`\${name} now has \${xp} XP\`);
console.log("Original XP unchanged:", profile.xp);`,
      expectedOutput: `Kiran now has 170 XP
Original XP unchanged: 120`,
    },
    commonMistakes: [
      'Using await outside an async function.',
      'Forgetting try/catch around await calls that may reject on network failures.',
    ],
    notes: [
      'Optional chaining (user?.profile?.xp) safely accesses nested properties without throwing TypeError.',
    ],
    quiz: [
      {
        id: 'js-obj-q1',
        prompt: 'What does `{ ...obj, xp: 200 }` do?',
        options: [
          'Mutates obj.xp directly',
          'Creates a new shallow copy of obj with xp set to 200',
          'Deletes all keys except xp',
          'Throws a SyntaxError',
        ],
        correctIndex: 1,
        explanation: 'Object spread copies enumerable own properties into a new object and overrides xp.',
      },
    ],
  },
];
