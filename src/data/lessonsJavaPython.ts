import { Lesson } from '../types';

export const JAVA_LESSONS: Lesson[] = [
  {
    id: 'java-intro',
    language: 'java',
    order: 1,
    title: 'Introduction to Java',
    subtitle: 'How Java compiles to bytecode, class structure, and your first program.',
    estimatedMinutes: 8,
    difficulty: 'Beginner',
    xpReward: 15,
    explanation: [
      'Java is a strongly typed, object-oriented programming language designed around the principle "Write Once, Run Anywhere." Instead of compiling directly to machine code for one CPU, the Java compiler (javac) translates your source code into platform-independent bytecode (.class files).',
      'The Java Virtual Machine (JVM) executes this bytecode on any operating system. Every executable Java program starts inside a class and requires a main method with a specific signature so the JVM knows where execution begins.',
    ],
    concepts: [
      {
        title: 'Class & File Name Match',
        detail: 'In Java, a public class named Main must be saved in a file named Main.java.',
      },
      {
        title: 'The main Entry Point',
        detail: 'public static void main(String[] args) is the exact method signature the JVM calls first.',
      },
      {
        title: 'Semicolons & Braces',
        detail: 'Every statement ends with a semicolon (;), and code blocks are enclosed in curly braces { }.',
      },
    ],
    syntaxExample: {
      label: 'Standard Java program skeleton',
      code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Message");
    }
}`,
    },
    codeExample: {
      title: 'Hello CODEARENA in Java',
      code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Welcome to CODEARENA!");
        System.out.println("Java Version Ready.");
    }
}`,
      expectedOutput: `Welcome to CODEARENA!
Java Version Ready.`,
    },
    commonMistakes: [
      'Forgetting the semicolon at the end of System.out.println(...).',
      'Misspelling String[] args or writing lowercase string instead of String.',
      'Naming the public class differently from the .java filename.',
    ],
    notes: [
      'System.out.println prints text followed by a newline; System.out.print stays on the same line.',
      'Java is case-sensitive: Main and main are completely different identifiers.',
    ],
    quiz: [
      {
        id: 'java-intro-q1',
        prompt: 'What does the Java compiler (javac) produce from a .java source file?',
        options: [
          'Platform-independent bytecode (.class)',
          'HTML and CSS documents',
          'Direct Windows-only .exe machine code',
          'A SQL database schema',
        ],
        correctIndex: 0,
        explanation: 'javac compiles .java source files into .class bytecode files executed by the JVM.',
      },
      {
        id: 'java-intro-q2',
        prompt: 'Which method signature serves as the entry point of a standalone Java application?',
        options: [
          'public void start()',
          'public static void main(String[] args)',
          'static int run(String args)',
          'def main():',
        ],
        correctIndex: 1,
        explanation: 'The JVM looks specifically for public static void main(String[] args) to start execution.',
      },
    ],
    codingPrompt: {
      title: 'Try Printing Two Lines',
      instruction: 'Print your name on the first line and "Learning Java" on the second line.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Alex");
        System.out.println("Learning Java");
    }
}`,
    },
  },
  {
    id: 'java-variables',
    language: 'java',
    order: 2,
    title: 'Variables and Data Types',
    subtitle: 'Storing numbers, characters, booleans, and text with static typing.',
    estimatedMinutes: 10,
    difficulty: 'Beginner',
    xpReward: 15,
    explanation: [
      'A variable is a named container in memory. Because Java is statically typed, you must declare the data type of every variable before you use it. This allows the compiler to catch type mismatches early.',
      'Java separates types into primitive types (int, double, boolean, char) which store simple values directly, and reference types (like String or arrays) which refer to objects in memory.',
    ],
    concepts: [
      {
        title: 'int vs double',
        detail: 'Use int for whole numbers (42, -7) and double for decimal numbers (3.14, 99.5).',
      },
      {
        title: 'boolean & char',
        detail: 'boolean stores only true or false. char stores a single Unicode character inside single quotes (\'A\').',
      },
      {
        title: 'String (Reference Type)',
        detail: 'String stores sequences of characters in double quotes ("Hello") and provides built-in methods like .length().',
      },
    ],
    syntaxExample: {
      label: 'Declaring and initializing variables',
      code: `int level = 3;
double accuracy = 92.5;
char grade = 'A';
boolean passed = true;
String track = "Java";`,
    },
    codeExample: {
      title: 'Student Profile Summary',
      code: `public class Main {
    public static void main(String[] args) {
        String name = "Maya";
        int lessonsCompleted = 4;
        double score = 95.5;
        boolean active = true;

        System.out.println("Student: " + name);
        System.out.println("Lessons: " + lessonsCompleted);
        System.out.println("Score: " + score + "%");
        System.out.println("Active: " + active);
    }
}`,
      expectedOutput: `Student: Maya
Lessons: 4
Score: 95.5%
Active: true`,
    },
    commonMistakes: [
      'Using single quotes for a String (\'hello\') instead of double quotes ("hello").',
      'Assigning a decimal value like 3.5 to an int variable without casting.',
      'Forgetting to initialize a local variable before reading it.',
    ],
    notes: [
      'Use final before a type (e.g., final int MAX_SCORE = 100;) to declare a constant whose value cannot change.',
      'Integer division in Java discards the fractional part: 5 / 2 evaluates to 2, not 2.5.',
    ],
    quiz: [
      {
        id: 'java-var-q1',
        prompt: 'What is the result of the Java expression: int x = 7 / 2; ?',
        options: ['3.5', '3', '4', 'Compilation error'],
        correctIndex: 1,
        explanation: 'Dividing two int values performs integer division and truncates the decimal portion, giving 3.',
      },
      {
        id: 'java-var-q2',
        prompt: 'Which declaration is valid in Java?',
        options: [
          'char letter = "A";',
          'boolean flag = 1;',
          'double price = 19.99;',
          'String count = 10;',
        ],
        correctIndex: 2,
        explanation: 'double stores floating-point numbers. char uses single quotes, boolean requires true/false, and String requires quotes.',
      },
    ],
  },
  {
    id: 'java-conditionals',
    language: 'java',
    order: 3,
    title: 'Operators & Conditional Statements',
    subtitle: 'Making decisions with comparison operators, if-else chains, and logical gates.',
    estimatedMinutes: 10,
    difficulty: 'Beginner',
    xpReward: 15,
    explanation: [
      'Programs rarely run in a straight line. Conditional statements evaluate a boolean condition and choose which block of code to execute.',
      'Java provides if, else if, and else blocks, along with comparison operators (==, !=, <, >, <=, >=) and logical operators (&& for AND, || for OR, ! for NOT).',
    ],
    concepts: [
      {
        title: 'Equality vs Assignment',
        detail: '= assigns a value, while == compares two primitive values for equality.',
      },
      {
        title: 'Logical Operators',
        detail: '&& is true only when both conditions are true; || is true if at least one condition is true.',
      },
      {
        title: 'Mutually Exclusive Branches',
        detail: 'In an if / else if / else chain, Java executes only the first matching branch.',
      },
    ],
    syntaxExample: {
      label: 'Conditional decision block',
      code: `if (score >= 90) {
    System.out.println("Grade A");
} else if (score >= 75) {
    System.out.println("Grade B");
} else {
    System.out.println("Keep Practicing");
}`,
    },
    codeExample: {
      title: 'Rank Tier Evaluator',
      code: `public class Main {
    public static void main(String[] args) {
        int xp = 420;
        boolean streakActive = true;

        if (xp >= 400 && streakActive) {
            System.out.println("Developer Tier Unlocked!");
        } else if (xp >= 150) {
            System.out.println("Apprentice Tier");
        } else {
            System.out.println("Novice Tier");
        }
    }
}`,
      expectedOutput: `Developer Tier Unlocked!`,
    },
    commonMistakes: [
      'Comparing two String values with == instead of .equals() (== compares object references, not text content).',
      'Putting a semicolon right after if (condition); which creates an empty statement.',
    ],
    notes: [
      'Java short-circuits && and ||: if the left side of && is false, the right side is not evaluated.',
    ],
    quiz: [
      {
        id: 'java-cond-q1',
        prompt: 'How should you compare two String variables s1 and s2 for identical text in Java?',
        options: ['s1 = s2', 's1 == s2', 's1.equals(s2)', 's1 === s2'],
        correctIndex: 2,
        explanation: 'Always use .equals() to compare String contents in Java; == checks reference identity.',
      },
    ],
  },
  {
    id: 'java-loops',
    language: 'java',
    order: 4,
    title: 'Loops in Java',
    subtitle: 'Repeating work cleanly with for, while, and enhanced for-each loops.',
    estimatedMinutes: 11,
    difficulty: 'Beginner',
    xpReward: 20,
    explanation: [
      'Loops repeat a block of code while a condition holds true. Use a for loop when you know the number of iterations in advance (such as counting 1 to 10 or stepping through array indices).',
      'Use a while loop when repetition depends on a condition whose iteration count is unknown beforehand. Always ensure the loop variable moves toward terminating the condition to avoid infinite loops.',
    ],
    concepts: [
      {
        title: 'for Loop Structure',
        detail: 'for (init; condition; update) groups initialization, termination check, and increment in one header.',
      },
      {
        title: 'while Loop',
        detail: 'Checks the condition before every iteration; runs 0 or more times.',
      },
      {
        title: 'break and continue',
        detail: 'break exits the loop immediately; continue skips the rest of the current iteration.',
      },
    ],
    syntaxExample: {
      label: 'Counting for loop',
      code: `for (int i = 1; i <= 5; i++) {
    System.out.println(i);
}`,
    },
    codeExample: {
      title: 'Sum of Even Numbers',
      code: `public class Main {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 2; i <= 10; i += 2) {
            sum += i;
        }
        System.out.println("Sum of evens: " + sum);
    }
}`,
      expectedOutput: `Sum of evens: 30`,
    },
    commonMistakes: [
      'Off-by-one errors: using <= array.length instead of < array.length.',
      'Forgetting to update the counter inside a while loop, causing an infinite loop.',
    ],
    notes: [
      'Variables declared inside the for (...) header exist only inside that loop block.',
    ],
    quiz: [
      {
        id: 'java-loop-q1',
        prompt: 'How many times does the loop `for (int i = 0; i < 5; i++)` execute?',
        options: ['4 times', '5 times', '6 times', 'Infinite times'],
        correctIndex: 1,
        explanation: 'i takes values 0, 1, 2, 3, and 4, which is 5 iterations.',
      },
    ],
  },
  {
    id: 'java-arrays',
    language: 'java',
    order: 5,
    title: 'Arrays and Indexing',
    subtitle: 'Fixed-size sequential collections, traversal, and bounds safety.',
    estimatedMinutes: 12,
    difficulty: 'Beginner',
    xpReward: 20,
    explanation: [
      'An array stores multiple values of the same data type in contiguous memory locations. Every element is accessed using a zero-based integer index from 0 up to length - 1.',
      'In Java, arrays have a fixed length once created, and every array exposes a .length property (not a method—no parentheses).',
    ],
    concepts: [
      {
        title: 'Zero-Based Indexing',
        detail: 'The first element is arr[0] and the last element is arr[arr.length - 1].',
      },
      {
        title: 'Enhanced for-each Loop',
        detail: 'for (int val : numbers) reads every item cleanly when you do not need the index.',
      },
    ],
    syntaxExample: {
      label: 'Creating and reading an array',
      code: `int[] scores = {85, 90, 78, 92};
System.out.println(scores[0]);      // 85
System.out.println(scores.length);  // 4`,
    },
    codeExample: {
      title: 'Finding the Maximum Value in an Array',
      code: `public class Main {
    public static void main(String[] args) {
        int[] values = {14, 38, 7, 52, 29};
        int max = values[0];

        for (int i = 1; i < values.length; i++) {
            if (values[i] > max) {
                max = values[i];
            }
        }
        System.out.println("Maximum: " + max);
    }
}`,
      expectedOutput: `Maximum: 52`,
    },
    commonMistakes: [
      'Accessing arr[arr.length], which throws ArrayIndexOutOfBoundsException.',
      'Writing arr.length() with parentheses—.length is a field on arrays, whereas .length() is a method on String.',
    ],
    notes: [
      'To dynamically resize a collection in Java, use ArrayList<Integer> from java.util.',
    ],
    quiz: [
      {
        id: 'java-arr-q1',
        prompt: 'What exception occurs when accessing index 5 of a 5-element Java array?',
        options: [
          'NullPointerException',
          'ArrayIndexOutOfBoundsException',
          'ArithmeticException',
          'No exception; it returns 0',
        ],
        correctIndex: 1,
        explanation: 'Valid indices for a 5-element array are 0 through 4. Index 5 throws ArrayIndexOutOfBoundsException.',
      },
    ],
  },
];

export const PYTHON_LESSONS: Lesson[] = [
  {
    id: 'python-intro',
    language: 'python',
    order: 1,
    title: 'Introduction to Python',
    subtitle: 'Readable syntax, dynamic execution, and indentation as block structure.',
    estimatedMinutes: 7,
    difficulty: 'Beginner',
    xpReward: 15,
    explanation: [
      'Python is a high-level, interpreted programming language designed for clarity and rapid problem solving. Instead of curly braces and semicolons, Python uses consistent indentation (typically 4 spaces) to define blocks of code.',
      'Python executes statements top-to-bottom without requiring a separate compilation step or a mandatory main class boilerplate, making it ideal for learning algorithms and building automation scripts.',
    ],
    concepts: [
      {
        title: 'Indentation Matters',
        detail: 'Spaces at the start of a line define scope. Mixing tabs and spaces causes IndentationError.',
      },
      {
        title: 'print() Built-in',
        detail: 'print(...) outputs values to the console and automatically adds a newline.',
      },
      {
        title: 'Comments with #',
        detail: 'Anything after # on a line is ignored by Python and serves as documentation.',
      },
    ],
    syntaxExample: {
      label: 'Python output and comments',
      code: `# Print a greeting
print("Hello, CODEARENA!")
print("Sum:", 10 + 5)`,
    },
    codeExample: {
      title: 'Formatted Greeting with f-strings',
      code: `platform = "CODEARENA"
module = "Python Path"
print(f"Welcome to {platform} — {module}")
print("Ready to visualize and practice.")`,
      expectedOutput: `Welcome to CODEARENA — Python Path
Ready to visualize and practice.`,
    },
    commonMistakes: [
      'Adding unexpected leading spaces on top-level lines (causes IndentationError).',
      'Forgetting parentheses around print(...)—Python 3 requires print("text").',
    ],
    notes: [
      'f-strings (f"Value: {x}") are the cleanest way to format variables inside strings in Python 3.6+.',
    ],
    quiz: [
      {
        id: 'py-intro-q1',
        prompt: 'How does Python delimit code blocks inside functions, loops, and conditionals?',
        options: [
          'Curly braces { }',
          'begin and end keywords',
          'Consistent indentation',
          'Semicolons ;',
        ],
        correctIndex: 2,
        explanation: 'Python uses indentation (usually 4 spaces per level) to define code blocks.',
      },
    ],
    codingPrompt: {
      title: 'Print a Formatted Message',
      instruction: 'Use an f-string to print your favorite language and current goal.',
      starterCode: `language = "Python"
goal = "Master Algorithms"
print(f"Learning {language} to {goal}")`,
    },
  },
  {
    id: 'python-variables',
    language: 'python',
    order: 2,
    title: 'Variables and Dynamic Types',
    subtitle: 'Working with int, float, str, bool, and type conversion.',
    estimatedMinutes: 9,
    difficulty: 'Beginner',
    xpReward: 15,
    explanation: [
      'In Python, you create a variable simply by assigning a value with =. Python is dynamically typed: the variable name itself does not lock into a single type, though every value at runtime has an exact type.',
      'Core built-in types include int (whole numbers), float (decimals), str (text), and bool (True or False, capitalized).',
    ],
    concepts: [
      {
        title: 'True Division vs Floor Division',
        detail: '7 / 2 returns 3.5 (float), whereas 7 // 2 returns 3 (integer floor division).',
      },
      {
        title: 'Explicit Type Casting',
        detail: 'Use int("42"), float("3.5"), or str(100) to convert between types explicitly.',
      },
    ],
    syntaxExample: {
      label: 'Python variables and types',
      code: `xp = 120          # int
accuracy = 94.5   # float
rank = "Novice"   # str
is_ready = True   # bool`,
    },
    codeExample: {
      title: 'Computing Average Score',
      code: `total_points = 275
quizzes = 3
average = total_points / quizzes
rounded_floor = total_points // quizzes

print("Exact average:", round(average, 2))
print("Floor division:", rounded_floor)
print("Type of average:", type(average).__name__)`,
      expectedOutput: `Exact average: 91.67
Floor division: 91
Type of average: float`,
    },
    commonMistakes: [
      'Writing true or false in lowercase instead of True / False.',
      'Trying to concatenate a string and integer directly with + ("XP: " + 50 raises TypeError). Use f-strings or str(50).',
    ],
    notes: [
      'Use snake_case (like total_points) for variable and function names per PEP 8.',
    ],
    quiz: [
      {
        id: 'py-var-q1',
        prompt: 'What does `9 // 2` evaluate to in Python 3?',
        options: ['4.5', '4', '5', '1'],
        correctIndex: 1,
        explanation: 'The // operator performs floor division, returning the integer quotient 4.',
      },
    ],
    codingPrompt: {
      title: 'Compute Percentage Score',
      instruction: 'Calculate and print the exact percentage and rounded percentage for 19 out of 25.',
      starterCode: `correct = 19
total = 25
pct = (correct / total) * 100
print(f"Exact: {pct}%")
print(f"Floored: {int(pct)}%")`,
    },
  },
  {
    id: 'python-control',
    language: 'python',
    order: 3,
    title: 'Conditionals and Loops',
    subtitle: 'if / elif / else, range(), for loops, and while loops.',
    estimatedMinutes: 11,
    difficulty: 'Beginner',
    xpReward: 20,
    explanation: [
      'Python conditions use if, elif (short for else if), and else, with a colon (:) at the end of each header line and English-like logical keywords: and, or, not.',
      'Python for loops iterate directly over sequences such as lists, strings, or range(start, stop, step) objects.',
    ],
    concepts: [
      {
        title: 'range(n)',
        detail: 'range(5) generates 0, 1, 2, 3, 4 (stopping before 5). range(1, 6) generates 1 through 5.',
      },
      {
        title: 'Logical Keywords',
        detail: 'Python uses and, or, and not instead of &&, ||, and !.',
      },
    ],
    syntaxExample: {
      label: 'if-elif-else and for loop',
      code: `for num in range(1, 6):
    if num % 2 == 0:
        print(num, "is even")
    else:
        print(num, "is odd")`,
    },
    codeExample: {
      title: 'Countdown and Sum',
      code: `total = 0
for n in range(1, 6):
    total += n

count = 3
while count > 0:
    print("T-minus", count)
    count -= 1

print("Sum 1..5 =", total)`,
      expectedOutput: `T-minus 3
T-minus 2
T-minus 1
Sum 1..5 = 15`,
    },
    commonMistakes: [
      'Forgetting the colon (:) after if, elif, else, for, or while.',
      'Assuming range(1, 5) includes 5—the stop value is always exclusive.',
    ],
    notes: [
      'You can combine an index and value cleanly using enumerate(items).',
    ],
    quiz: [
      {
        id: 'py-ctrl-q1',
        prompt: 'What sequence of numbers does `list(range(2, 8, 2))` produce?',
        options: ['[2, 4, 6, 8]', '[2, 4, 6]', '[2, 3, 4, 5, 6, 7]', '[0, 2, 4, 6]'],
        correctIndex: 1,
        explanation: 'range(2, 8, 2) starts at 2, steps by 2, and stops before 8: 2, 4, 6.',
      },
    ],
    codingPrompt: {
      title: 'Print Multiples of 3',
      instruction: 'Use a for loop with range() to print all multiples of 3 from 3 to 18.',
      starterCode: `for n in range(3, 19, 3):
    print(n)`,
    },
  },
  {
    id: 'python-lists',
    language: 'python',
    order: 4,
    title: 'Lists, Tuples, and Dictionaries',
    subtitle: 'Python core data structures: ordered lists, immutable tuples, and key-value dicts.',
    estimatedMinutes: 12,
    difficulty: 'Beginner',
    xpReward: 20,
    explanation: [
      'Python lists are dynamic, ordered arrays that can grow or shrink with .append() and .pop(). They support negative indexing (-1 accesses the last element) and slicing (items[1:4]).',
      'Dictionaries (dict) map unique keys to values in average O(1) lookup time, making them indispensable for frequency counting and fast lookups.',
    ],
    concepts: [
      {
        title: 'List Slicing',
        detail: 'nums[start:end] returns a new list from start up to (not including) end.',
      },
      {
        title: 'Dictionary Lookup',
        detail: 'scores.get("Alice", 0) safely returns 0 if "Alice" is missing instead of raising KeyError.',
      },
    ],
    syntaxExample: {
      label: 'List and Dictionary basics',
      code: `nums = [10, 20, 30]
nums.append(40)
last = nums[-1]  # 40

xp_map = {"arrays": 50, "loops": 45}`,
    },
    codeExample: {
      title: 'Word Frequency Counter',
      code: `words = ["java", "python", "python", "c", "java", "python"]
counts = {}

for w in words:
    counts[w] = counts.get(w, 0) + 1

for lang, freq in counts.items():
    print(f"{lang}: {freq}")`,
      expectedOutput: `java: 2
python: 3
c: 1`,
    },
    commonMistakes: [
      'Modifying a list while iterating directly over it with a for loop.',
      'Assuming dict[missing_key] returns None—it raises KeyError; use .get() for safe defaults.',
    ],
    notes: [
      'Tuples like (10, 20) are immutable sequences—great for fixed coordinates or returning multiple values.',
    ],
    quiz: [
      {
        id: 'py-list-q1',
        prompt: 'Given `nums = [5, 10, 15, 20]`, what is `nums[-2]`?',
        options: ['10', '15', '20', 'IndexError'],
        correctIndex: 1,
        explanation: 'Negative indices count from the end: -1 is 20, and -2 is 15.',
      },
    ],
  },
  {
    id: 'python-functions',
    language: 'python',
    order: 5,
    title: 'Functions and Recursion Basics',
    subtitle: 'Reusable logic with def, parameters, return values, and base cases.',
    estimatedMinutes: 12,
    difficulty: 'Intermediate',
    xpReward: 25,
    explanation: [
      'Functions let you package a piece of logic under a clear name using the def keyword. Well-designed functions take explicit inputs (parameters) and return a computed output with return rather than relying on global state.',
      'A function can also call itself—a technique called recursion—provided it has a base case that stops the calls and a recursive step that moves toward the base case.',
    ],
    concepts: [
      {
        title: 'return vs print',
        detail: 'print displays text on screen; return sends a value back to the caller so it can be stored or reused.',
      },
      {
        title: 'Base Case in Recursion',
        detail: 'Without a reachable base case, recursion exceeds Python’s recursion limit and raises RecursionError.',
      },
    ],
    syntaxExample: {
      label: 'Defining a function with type hints',
      code: `def is_even(n: int) -> bool:
    return n % 2 == 0`,
    },
    codeExample: {
      title: 'Recursive Factorial Function',
      code: `def factorial(n: int) -> int:
    if n <= 1:
        return 1
    return n * factorial(n - 1)

for k in range(1, 6):
    print(f"{k}! = {factorial(k)}")`,
      expectedOutput: `1! = 1
2! = 2
3! = 6
4! = 24
5! = 120`,
    },
    commonMistakes: [
      'Forgetting the return statement—functions without return evaluate to None.',
      'Using a mutable list as a default parameter (def add(x, items=[])). Use items=None instead.',
    ],
    notes: [
      'Type hints (n: int -> int) improve readability and tooling support, though Python does not enforce them at runtime.',
    ],
    quiz: [
      {
        id: 'py-fn-q1',
        prompt: 'What does a Python function return if execution reaches its end without hitting a `return` statement?',
        options: ['0', 'False', 'None', 'An empty string'],
        correctIndex: 2,
        explanation: 'Every Python function implicitly returns None if no return value is specified.',
      },
    ],
    codingPrompt: {
      title: 'Recursive Power Function',
      instruction: 'Run and modify power(base, exp) to compute powers recursively.',
      starterCode: `def power(base, exp):
    if exp == 0:
        return 1
    return base * power(base, exp - 1)

print("2^5 =", power(2, 5))`,
    },
  },
];
