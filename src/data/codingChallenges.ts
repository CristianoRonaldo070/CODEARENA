import { CodingChallenge } from '../types';

export const CODING_CHALLENGES: CodingChallenge[] = [
  {
    id: 'code-max-array',
    title: 'Find Maximum Element',
    category: 'Arrays',
    difficulty: 'Beginner',
    description:
      'Write a function `findMax(nums)` that takes a non-empty array/list of integers and returns the largest integer without using a built-in max shortcut.',
    examples: [
      { input: 'nums = [14, 38, 7, 52, 29]', output: '52' },
      { input: 'nums = [-10, -3, -25]', output: '-3', explanation: 'Handles negative numbers properly.' },
    ],
    constraints: ['1 <= len(nums) <= 1000', 'Elements may be negative'],
    functionName: 'findMax',
    starterCode: {
      python: `def findMax(nums):
    # Return the maximum integer in nums
    best = nums[0]
    for x in nums:
        if x > best:
            best = x
    return best
`,
      javascript: `function findMax(nums) {
  // Return the maximum integer in nums
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] > best) {
      best = nums[i];
    }
  }
  return best;
}
`,
    },
    referenceSolution: {
      python: `def findMax(nums):
    best = nums[0]
    for num in nums[1:]:
        if num > best:
            best = num
    return best`,
      javascript: `function findMax(nums) {
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] > best) best = nums[i];
  }
  return best;
}`,
    },
    testCases: [
      { id: 't1', label: 'Positive numbers', args: [[14, 38, 7, 52, 29]], expected: 52 },
      { id: 't2', label: 'All negative numbers', args: [[-10, -3, -25]], expected: -3 },
      { id: 't3', label: 'Single element', args: [[42]], expected: 42 },
      { id: 't4', label: 'Duplicates at end', args: [[5, 9, 2, 9]], expected: 9, isHidden: true },
    ],
    xpReward: 15,
  },
  {
    id: 'code-sum-evens',
    title: 'Sum of Even Numbers',
    category: 'Loops',
    difficulty: 'Beginner',
    description:
      'Write a function `sumEvens(nums)` that returns the sum of all even integers in the input list/array. Return 0 if no even numbers exist.',
    examples: [
      { input: 'nums = [1, 2, 3, 4, 6]', output: '12', explanation: '2 + 4 + 6 = 12' },
      { input: 'nums = [1, 3, 5]', output: '0' },
    ],
    constraints: ['0 <= len(nums) <= 1000'],
    functionName: 'sumEvens',
    starterCode: {
      python: `def sumEvens(nums):
    # Sum only even integers in nums
    total = 0
    
    return total
`,
      javascript: `function sumEvens(nums) {
  // Sum only even integers in nums
  let total = 0;
  
  return total;
}
`,
    },
    referenceSolution: {
      python: `def sumEvens(nums):
    total = 0
    for x in nums:
        if x % 2 == 0:
            total += x
    return total`,
      javascript: `function sumEvens(nums) {
  let total = 0;
  for (const x of nums) {
    if (x % 2 === 0) total += x;
  }
  return total;
}`,
    },
    testCases: [
      { id: 't1', label: 'Mixed numbers', args: [[1, 2, 3, 4, 6]], expected: 12 },
      { id: 't2', label: 'Only odd numbers', args: [[1, 3, 5]], expected: 0 },
      { id: 't3', label: 'Empty list', args: [[]], expected: 0 },
      { id: 't4', label: 'Negative evens', args: [[-4, -3, 2, 0]], expected: -2, isHidden: true },
    ],
    xpReward: 15,
  },
  {
    id: 'code-count-vowels',
    title: 'Count Vowels in String',
    category: 'Strings',
    difficulty: 'Beginner',
    description:
      'Write a function `countVowels(text)` that counts how many vowels (a, e, i, o, u — both lowercase and uppercase) appear in `text`.',
    examples: [
      { input: 'text = "CodeArena"', output: '5' },
      { input: 'text = "rhythm"', output: '0' },
    ],
    constraints: ['0 <= len(text) <= 1000'],
    functionName: 'countVowels',
    starterCode: {
      python: `def countVowels(text):
    vowels = "aeiouAEIOU"
    count = 0
    # Loop over characters in text
    
    return count
`,
      javascript: `function countVowels(text) {
  const vowels = "aeiouAEIOU";
  let count = 0;
  // Loop over characters in text
  
  return count;
}
`,
    },
    referenceSolution: {
      python: `def countVowels(text):
    vowels = "aeiouAEIOU"
    count = 0
    for ch in text:
        if ch in vowels:
            count += 1
    return count`,
      javascript: `function countVowels(text) {
  const vowels = "aeiouAEIOU";
  let count = 0;
  for (const ch of text) {
    if (vowels.includes(ch)) count += 1;
  }
  return count;
}`,
    },
    testCases: [
      { id: 't1', label: 'Mixed case', args: ['CodeArena'], expected: 5 },
      { id: 't2', label: 'No vowels', args: ['rhythm'], expected: 0 },
      { id: 't3', label: 'Empty string', args: [''], expected: 0 },
      { id: 't4', label: 'All uppercase', args: ['AEIOU'], expected: 5, isHidden: true },
    ],
    xpReward: 15,
  },
  {
    id: 'code-reverse-string',
    title: 'Reverse a String',
    category: 'Strings',
    difficulty: 'Beginner',
    description:
      'Write a function `reverseString(s)` that returns the reversed version of string `s`.',
    examples: [
      { input: 's = "arena"', output: '"anera"' },
      { input: 's = "ab"', output: '"ba"' },
    ],
    constraints: ['0 <= len(s) <= 1000'],
    functionName: 'reverseString',
    starterCode: {
      python: `def reverseString(s):
    # Return s reversed
    result = ""
    
    return result
`,
      javascript: `function reverseString(s) {
  // Return s reversed
  let result = "";
  
  return result;
}
`,
    },
    referenceSolution: {
      python: `def reverseString(s):
    return s[::-1]`,
      javascript: `function reverseString(s) {
  let out = "";
  for (let i = s.length - 1; i >= 0; i--) {
    out += s[i];
  }
  return out;
}`,
    },
    testCases: [
      { id: 't1', label: 'Standard word', args: ['arena'], expected: 'anera' },
      { id: 't2', label: 'Two chars', args: ['ab'], expected: 'ba' },
      { id: 't3', label: 'Empty string', args: [''], expected: '' },
      { id: 't4', label: 'With spaces', args: ['hi js'], expected: 'sj ih', isHidden: true },
    ],
    xpReward: 15,
  },
  {
    id: 'code-palindrome',
    title: 'Check Palindrome',
    category: 'Strings',
    difficulty: 'Beginner',
    description:
      'Write a function `isPalindrome(s)` that returns `true`/`True` if string `s` reads the same forwards and backwards (case-sensitive), and `false`/`False` otherwise.',
    examples: [
      { input: 's = "racecar"', output: 'true' },
      { input: 's = "hello"', output: 'false' },
    ],
    constraints: ['Use a two-pointer loop for O(1) extra space'],
    functionName: 'isPalindrome',
    starterCode: {
      python: `def isPalindrome(s):
    left = 0
    right = len(s) - 1
    # Compare characters moving inward
    
    return True
`,
      javascript: `function isPalindrome(s) {
  let left = 0;
  let right = s.length - 1;
  // Compare characters moving inward
  
  return true;
}
`,
    },
    referenceSolution: {
      python: `def isPalindrome(s):
    left = 0
    right = len(s) - 1
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True`,
      javascript: `function isPalindrome(s) {
  let left = 0;
  let right = s.length - 1;
  while (left < right) {
    if (s[left] !== s[right]) return false;
    left += 1;
    right -= 1;
  }
  return true;
}`,
    },
    testCases: [
      { id: 't1', label: 'Odd palindrome', args: ['racecar'], expected: true },
      { id: 't2', label: 'Non-palindrome', args: ['hello'], expected: false },
      { id: 't3', label: 'Even palindrome', args: ['abba'], expected: true },
      { id: 't4', label: 'Single char', args: ['z'], expected: true, isHidden: true },
    ],
    xpReward: 15,
  },
  {
    id: 'code-factorial',
    title: 'Factorial of N',
    category: 'Functions',
    difficulty: 'Beginner',
    description:
      'Write a function `factorial(n)` that returns `n!` (the product of all integers from 1 to `n`, with `0! = 1`).',
    examples: [
      { input: 'n = 5', output: '120', explanation: '5 * 4 * 3 * 2 * 1 = 120' },
      { input: 'n = 0', output: '1' },
    ],
    constraints: ['0 <= n <= 12'],
    functionName: 'factorial',
    starterCode: {
      python: `def factorial(n):
    # Handle base case 0! = 1
    
    return 1
`,
      javascript: `function factorial(n) {
  // Handle base case 0! = 1
  
  return 1;
}
`,
    },
    referenceSolution: {
      python: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)`,
      javascript: `function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}`,
    },
    testCases: [
      { id: 't1', label: 'n = 5', args: [5], expected: 120 },
      { id: 't2', label: 'n = 0', args: [0], expected: 1 },
      { id: 't3', label: 'n = 1', args: [1], expected: 1 },
      { id: 't4', label: 'n = 7', args: [7], expected: 5040, isHidden: true },
    ],
    xpReward: 15,
  },
  {
    id: 'code-fizzbuzz',
    title: 'FizzBuzz List',
    category: 'Loops',
    difficulty: 'Beginner',
    description:
      'Write a function `fizzBuzz(n)` that returns an array/list of strings from 1 to `n`: `"FizzBuzz"` if divisible by 3 and 5, `"Fizz"` if divisible by 3, `"Buzz"` if divisible by 5, otherwise the number as a string.',
    examples: [
      { input: 'n = 5', output: '["1", "2", "Fizz", "4", "Buzz"]' },
    ],
    constraints: ['1 <= n <= 100'],
    functionName: 'fizzBuzz',
    starterCode: {
      python: `def fizzBuzz(n):
    result = []
    for i in range(1, n + 1):
        # Append FizzBuzz, Fizz, Buzz, or str(i)
        pass
    return result
`,
      javascript: `function fizzBuzz(n) {
  const result = [];
  for (let i = 1; i <= n; i++) {
    // Push "FizzBuzz", "Fizz", "Buzz", or String(i)
    
  }
  return result;
}
`,
    },
    referenceSolution: {
      python: `def fizzBuzz(n):
    result = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            result.append("FizzBuzz")
        elif i % 3 == 0:
            result.append("Fizz")
        elif i % 5 == 0:
            result.append("Buzz")
        else:
            result.append(str(i))
    return result`,
      javascript: `function fizzBuzz(n) {
  const result = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) result.push("FizzBuzz");
    else if (i % 3 === 0) result.push("Fizz");
    else if (i % 5 === 0) result.push("Buzz");
    else result.push(String(i));
  }
  return result;
}`,
    },
    testCases: [
      { id: 't1', label: 'n = 5', args: [5], expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
      {
        id: 't2',
        label: 'n = 15 (includes FizzBuzz)',
        args: [15],
        expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'],
      },
      { id: 't3', label: 'n = 1', args: [1], expected: ['1'], isHidden: true },
    ],
    xpReward: 15,
  },
  {
    id: 'code-binary-search',
    title: 'Implement Binary Search',
    category: 'Searching',
    difficulty: 'Intermediate',
    description:
      'Given a sorted array/list `nums` of distinct integers and an integer `target`, implement `binarySearch(nums, target)` to return the index of `target`, or `-1` if not found.',
    examples: [
      { input: 'nums = [3, 8, 12, 17, 23, 31], target = 23', output: '4' },
      { input: 'nums = [3, 8, 12], target = 10', output: '-1' },
    ],
    constraints: ['Target O(log n) time and O(1) space'],
    functionName: 'binarySearch',
    starterCode: {
      python: `def binarySearch(nums, target):
    low = 0
    high = len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        # Check nums[mid] against target
        
    return -1
`,
      javascript: `function binarySearch(nums, target) {
  let low = 0;
  let high = nums.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    // Check nums[mid] against target
    
  }
  return -1;
}
`,
    },
    referenceSolution: {
      python: `def binarySearch(nums, target):
    low = 0
    high = len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
      javascript: `function binarySearch(nums, target) {
  let low = 0;
  let high = nums.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
    },
    testCases: [
      { id: 't1', label: 'Found in right half', args: [[3, 8, 12, 17, 23, 31], 23], expected: 4 },
      { id: 't2', label: 'Not present', args: [[3, 8, 12], 10], expected: -1 },
      { id: 't3', label: 'First element', args: [[5, 10, 15, 20], 5], expected: 0 },
      { id: 't4', label: 'Empty array', args: [[], 7], expected: -1, isHidden: true },
    ],
    xpReward: 20,
  },
  {
    id: 'code-two-sum',
    title: 'Two Sum Indices',
    category: 'Arrays',
    difficulty: 'Intermediate',
    description:
      'Given an array of integers `nums` and an integer `target`, return the two indices `[i, j]` (with `i < j`) whose values add up to `target`. Exactly one valid pair exists.',
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', explanation: 'nums[0] + nums[1] == 9' },
    ],
    constraints: ['2 <= len(nums) <= 1000', 'Return indices in ascending order [i, j]'],
    functionName: 'twoSum',
    starterCode: {
      python: `def twoSum(nums, target):
    seen = {}
    for i in range(len(nums)):
        # Check if (target - nums[i]) is in seen
        pass
    return []
`,
      javascript: `function twoSum(nums, target) {
  const seen = {};
  for (let i = 0; i < nums.length; i++) {
    // Check if (target - nums[i]) exists in seen
    
  }
  return [];
}
`,
    },
    referenceSolution: {
      python: `def twoSum(nums, target):
    seen = {}
    for i in range(len(nums)):
        need = target - nums[i]
        if str(need) in seen:
            return [seen[str(need)], i]
        seen[str(nums[i])] = i
    return []`,
      javascript: `function twoSum(nums, target) {
  const seen = {};
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (need in seen) return [seen[need], i];
    seen[nums[i]] = i;
  }
  return [];
}`,
    },
    testCases: [
      { id: 't1', label: 'Standard case', args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { id: 't2', label: 'Pair later in array', args: [[3, 2, 4], 6], expected: [1, 2] },
      { id: 't3', label: 'Duplicate values', args: [[3, 3], 6], expected: [0, 1], isHidden: true },
    ],
    xpReward: 20,
  },
  {
    id: 'code-valid-brackets',
    title: 'Balanced Brackets (Stack)',
    category: 'Stack',
    difficulty: 'Intermediate',
    description:
      'Given a string `s` containing only `(`, `)`, `{`, `}`, `[`, `]`, return `true`/`True` if all brackets close in the correct LIFO order, and `false`/`False` otherwise.',
    examples: [
      { input: 's = "{[()]}"', output: 'true' },
      { input: 's = "([)]"', output: 'false' },
    ],
    constraints: ['Use a stack to achieve O(n) time'],
    functionName: 'isValidBrackets',
    starterCode: {
      python: `def isValidBrackets(s):
    stack = []
    pairs = {")": "(", "]": "[", "}": "{"}
    for ch in s:
        # Push opening brackets, match closing brackets
        pass
    return len(stack) == 0
`,
      javascript: `function isValidBrackets(s) {
  const stack = [];
  const pairs = { ")": "(", "]": "[", "}": "{" };
  for (const ch of s) {
    // Push opening brackets, match closing brackets
    
  }
  return stack.length === 0;
}
`,
    },
    referenceSolution: {
      python: `def isValidBrackets(s):
    stack = []
    pairs = {")": "(", "]": "[", "}": "{"}
    for ch in s:
        if ch in pairs:
            if len(stack) == 0 or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return len(stack) == 0`,
      javascript: `function isValidBrackets(s) {
  const stack = [];
  const pairs = { ")": "(", "]": "[", "}": "{" };
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.length === 0 || stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}`,
    },
    testCases: [
      { id: 't1', label: 'Nested valid', args: ['{[()]}'], expected: true },
      { id: 't2', label: 'Mismatched order', args: ['([)]'], expected: false },
      { id: 't3', label: 'Unclosed bracket', args: ['((('], expected: false },
      { id: 't4', label: 'Empty string', args: [''], expected: true, isHidden: true },
    ],
    xpReward: 20,
  },
  {
    id: 'code-merge-sorted',
    title: 'Merge Two Sorted Arrays',
    category: 'Sorting',
    difficulty: 'Intermediate',
    description:
      'Given two ascending sorted arrays `a` and `b`, return a single sorted array containing all elements from both arrays in O(n + m) time.',
    examples: [
      { input: 'a = [1, 4, 7], b = [2, 3, 8]', output: '[1, 2, 3, 4, 7, 8]' },
    ],
    constraints: ['Do not call .sort() on the combined array — use two pointers'],
    functionName: 'mergeSorted',
    starterCode: {
      python: `def mergeSorted(a, b):
    i = 0
    j = 0
    merged = []
    # Compare a[i] and b[j] while both have elements
    
    return merged
`,
      javascript: `function mergeSorted(a, b) {
  let i = 0;
  let j = 0;
  const merged = [];
  // Compare a[i] and b[j] while both have elements
  
  return merged;
}
`,
    },
    referenceSolution: {
      python: `def mergeSorted(a, b):
    i = 0
    j = 0
    merged = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            merged.append(a[i])
            i += 1
        else:
            merged.append(b[j])
            j += 1
    while i < len(a):
        merged.append(a[i])
        i += 1
    while j < len(b):
        merged.append(b[j])
        j += 1
    return merged`,
      javascript: `function mergeSorted(a, b) {
  let i = 0, j = 0;
  const merged = [];
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) merged.push(a[i++]);
    else merged.push(b[j++]);
  }
  while (i < a.length) merged.push(a[i++]);
  while (j < b.length) merged.push(b[j++]);
  return merged;
}`,
    },
    testCases: [
      { id: 't1', label: 'Interleaved arrays', args: [[1, 4, 7], [2, 3, 8]], expected: [1, 2, 3, 4, 7, 8] },
      { id: 't2', label: 'One empty array', args: [[], [5, 9]], expected: [5, 9] },
      { id: 't3', label: 'Duplicates', args: [[1, 2], [1, 3]], expected: [1, 1, 2, 3], isHidden: true },
    ],
    xpReward: 25,
  },
  {
    id: 'code-fibonacci',
    title: 'Nth Fibonacci Number',
    category: 'Functions',
    difficulty: 'Intermediate',
    description:
      'Write a function `fibonacci(n)` that returns the `n`-th Fibonacci number where `fibonacci(0) = 0`, `fibonacci(1) = 1`, and `fibonacci(n) = fibonacci(n-1) + fibonacci(n-2)`.',
    examples: [
      { input: 'n = 6', output: '8', explanation: 'Sequence: 0, 1, 1, 2, 3, 5, 8' },
    ],
    constraints: ['0 <= n <= 35', 'Prefer an O(n) iterative loop'],
    functionName: 'fibonacci',
    starterCode: {
      python: `def fibonacci(n):
    if n <= 1:
        return n
    a, b = 0, 1
    # Iterate from 2 to n
    
    return b
`,
      javascript: `function fibonacci(n) {
  if (n <= 1) return n;
  let a = 0, b = 1;
  // Iterate from 2 to n
  
  return b;
}
`,
    },
    referenceSolution: {
      python: `def fibonacci(n):
    if n <= 1:
        return n
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b`,
      javascript: `function fibonacci(n) {
  if (n <= 1) return n;
  let a = 0, b = 1;
  for (let i = 2; i <= n; i++) {
    const next = a + b;
    a = b;
    b = next;
  }
  return b;
}`,
    },
    testCases: [
      { id: 't1', label: 'n = 6', args: [6], expected: 8 },
      { id: 't2', label: 'n = 0', args: [0], expected: 0 },
      { id: 't3', label: 'n = 1', args: [1], expected: 1 },
      { id: 't4', label: 'n = 10', args: [10], expected: 55, isHidden: true },
    ],
    xpReward: 20,
  },
];
