import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const PROBLEMS = [
  // ── Easy (10) ──────────────────────────────────────────────────────────────
  {
    id: 1, slug: "two-sum", title: "Two Sum", difficulty: "Easy",
    category: "Array", acceptance: "49%", frequency: "Very High",
    tags: ["Array", "Hash Table"],
    description: `Given an array of integers <code>nums</code> and an integer <code>target</code>, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.`,
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "nums[0] + nums[1] = 2 + 7 = 9" },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
    ],
    constraints: ["2 ≤ nums.length ≤ 10⁴", "-10⁹ ≤ nums[i] ≤ 10⁹", "Only one valid answer exists"],
    hint: "Use a hash map to store seen values and check for complement in O(n).",
    boilerplate: {
      python: `def two_sum(nums, target):
    # Your solution here
    pass

# Test cases
print(two_sum([2, 7, 11, 15], 9))  # Expected: [0, 1]
print(two_sum([3, 2, 4], 6))       # Expected: [1, 2]`,
      java: `import java.util.*;
public class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Your solution here
        return new int[]{};
    }
    public static void main(String[] args) {
        Solution s = new Solution();
        System.out.println(Arrays.toString(s.twoSum(new int[]{2,7,11,15}, 9)));
    }
}`,
    },
    solution: {
      python: `def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []

print(two_sum([2, 7, 11, 15], 9))  # [0, 1]
print(two_sum([3, 2, 4], 6))       # [1, 2]`,
      java: `import java.util.*;
public class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int comp = target - nums[i];
            if (seen.containsKey(comp)) return new int[]{seen.get(comp), i};
            seen.put(nums[i], i);
        }
        return new int[]{};
    }
    public static void main(String[] args) {
        Solution s = new Solution();
        System.out.println(Arrays.toString(s.twoSum(new int[]{2,7,11,15}, 9)));
    }
}`,
    },
    explanation: {
      approach: "Hash Map (One Pass)",
      complexity: { time: "O(n)", space: "O(n)" },
      steps: [
        "Initialize an empty hash map to store each number and its index.",
        "For each number, compute its complement: target - nums[i].",
        "If the complement already exists in the map, return both indices immediately.",
        "Otherwise, store the current number and index in the map.",
        "This avoids the O(n²) brute force by trading space for time."
      ],
      keyInsight: "Instead of searching for the complement after storing all elements (two-pass), we check before inserting — making it one-pass O(n)."
    }
  },
  {
    id: 2, slug: "reverse-string", title: "Reverse String", difficulty: "Easy",
    category: "String", acceptance: "75%", frequency: "High",
    tags: ["String", "Two Pointers"],
    description: "Write a function that reverses a string. The input string is given as an array of characters.\n\nYou must do this by modifying the input array in-place with O(1) extra memory.",
    examples: [
      { input: 's = ["h","e","l","l","o"]', output: '["o","l","l","e","h"]' },
      { input: 's = ["H","a","n","n","a","h"]', output: '["h","a","n","n","a","H"]' },
    ],
    constraints: ["1 ≤ s.length ≤ 10⁵", "s[i] is a printable ASCII character"],
    hint: "Use two pointers — one at start, one at end — and swap until they meet.",
    boilerplate: {
      python: `def reverse_string(s):
    # Your solution here (modify in-place, O(1) space)
    pass

s = ["h","e","l","l","o"]
reverse_string(s)
print(s)  # Expected: ['o', 'l', 'l', 'e', 'h']`,
      java: `public class Solution {
    public void reverseString(char[] s) {
        // Your solution here
    }
    public static void main(String[] args) {
        Solution sol = new Solution();
        char[] s = {'h','e','l','l','o'};
        sol.reverseString(s);
        System.out.println(new String(s));
    }
}`,
    },
    solution: {
      python: `def reverse_string(s):
    left, right = 0, len(s) - 1
    while left < right:
        s[left], s[right] = s[right], s[left]
        left += 1
        right -= 1

s = ["h","e","l","l","o"]
reverse_string(s)
print(s)  # ['o', 'l', 'l', 'e', 'h']`,
      java: `public class Solution {
    public void reverseString(char[] s) {
        int l = 0, r = s.length - 1;
        while (l < r) {
            char tmp = s[l]; s[l] = s[r]; s[r] = tmp;
            l++; r--;
        }
    }
    public static void main(String[] args) {
        Solution sol = new Solution();
        char[] s = {'h','e','l','l','o'};
        sol.reverseString(s);
        System.out.println(new String(s));
    }
}`,
    },
    explanation: {
      approach: "Two Pointers",
      complexity: { time: "O(n)", space: "O(1)" },
      steps: [
        "Place one pointer at the start (left = 0) and one at the end (right = len-1).",
        "Swap the characters at both pointers.",
        "Move left pointer forward and right pointer backward.",
        "Repeat until the pointers meet in the middle.",
        "This satisfies the O(1) space requirement since we swap in-place."
      ],
      keyInsight: "Two pointers converging from both ends is the canonical pattern for in-place array/string reversal — no extra memory needed."
    }
  },
  {
    id: 3, slug: "palindrome-number", title: "Palindrome Number", difficulty: "Easy",
    category: "Math", acceptance: "52%", frequency: "High",
    tags: ["Math"],
    description: "Given an integer <code>x</code>, return <code>true</code> if <code>x</code> is a palindrome, and <code>false</code> otherwise.\n\nA palindrome reads the same forward and backward.",
    examples: [
      { input: "x = 121", output: "true", explanation: "121 reads as 121 from left to right and right to left." },
      { input: "x = -121", output: "false", explanation: "From left to right: -121. From right to left: 121-. Not a palindrome." },
    ],
    constraints: ["-2³¹ ≤ x ≤ 2³¹ - 1"],
    hint: "Negative numbers are never palindromes. Convert to string and use two pointers.",
    boilerplate: {
      python: `def is_palindrome(x):
    # Your solution here
    pass

print(is_palindrome(121))   # Expected: True
print(is_palindrome(-121))  # Expected: False
print(is_palindrome(10))    # Expected: False`,
      java: `public class Solution {
    public boolean isPalindrome(int x) {
        // Your solution here
        return false;
    }
    public static void main(String[] args) {
        Solution sol = new Solution();
        System.out.println(sol.isPalindrome(121));
        System.out.println(sol.isPalindrome(-121));
    }
}`,
    },
    solution: {
      python: `def is_palindrome(x):
    if x < 0:
        return False
    s = str(x)
    return s == s[::-1]

print(is_palindrome(121))   # True
print(is_palindrome(-121))  # False
print(is_palindrome(10))    # False`,
      java: `public class Solution {
    public boolean isPalindrome(int x) {
        if (x < 0) return false;
        String s = String.valueOf(x);
        int l = 0, r = s.length() - 1;
        while (l < r) {
            if (s.charAt(l) != s.charAt(r)) return false;
            l++; r--;
        }
        return true;
    }
    public static void main(String[] args) {
        Solution sol = new Solution();
        System.out.println(sol.isPalindrome(121));
        System.out.println(sol.isPalindrome(-121));
    }
}`,
    },
    explanation: {
      approach: "String Comparison",
      complexity: { time: "O(log n)", space: "O(log n)" },
      steps: [
        "Immediately return false for negative numbers — they can never be palindromes due to the minus sign.",
        "Convert the integer to a string.",
        "Compare the string with its reverse using slicing (Python) or two pointers (Java).",
        "Return true if they match, false otherwise."
      ],
      keyInsight: "The follow-up asks to solve without string conversion — you can reverse only half the number using math and compare halves."
    }
  },
  {
    id: 4, slug: "fizzbuzz", title: "FizzBuzz", difficulty: "Easy",
    category: "Math", acceptance: "67%", frequency: "High",
    tags: ["Math", "String", "Simulation"],
    description: `Given an integer <code>n</code>, return a string array where:\n\n• <code>answer[i] == "FizzBuzz"</code> if i is divisible by 3 and 5\n• <code>answer[i] == "Fizz"</code> if i is divisible by 3\n• <code>answer[i] == "Buzz"</code> if i is divisible by 5\n• <code>answer[i] == i</code> (as a string) otherwise`,
    examples: [
      { input: "n = 3", output: '["1","2","Fizz"]' },
      { input: "n = 5", output: '["1","2","Fizz","4","Buzz"]' },
    ],
    constraints: ["1 ≤ n ≤ 10⁴"],
    hint: "Check divisibility by 15 first, then 3, then 5.",
    boilerplate: {
      python: `def fizz_buzz(n):
    result = []
    # Your solution here
    return result

print(fizz_buzz(15))`,
      java: `import java.util.*;
public class Solution {
    public List<String> fizzBuzz(int n) {
        List<String> res = new ArrayList<>();
        // Your solution here
        return res;
    }
    public static void main(String[] args) {
        System.out.println(new Solution().fizzBuzz(15));
    }
}`,
    },
    solution: {
      python: `def fizz_buzz(n):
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
    return result

print(fizz_buzz(15))`,
      java: `import java.util.*;
public class Solution {
    public List<String> fizzBuzz(int n) {
        List<String> res = new ArrayList<>();
        for (int i = 1; i <= n; i++) {
            if (i % 15 == 0) res.add("FizzBuzz");
            else if (i % 3 == 0) res.add("Fizz");
            else if (i % 5 == 0) res.add("Buzz");
            else res.add(String.valueOf(i));
        }
        return res;
    }
    public static void main(String[] args) {
        System.out.println(new Solution().fizzBuzz(15));
    }
}`,
    },
    explanation: {
      approach: "Modulo Simulation",
      complexity: { time: "O(n)", space: "O(n)" },
      steps: [
        "Iterate from 1 to n inclusive.",
        "Check divisibility by 15 first (both 3 and 5) — order matters!",
        "Then check divisibility by 3 alone, then 5 alone.",
        "Otherwise append the number as a string.",
        "Checking 15 first avoids the bug of printing 'Fizz' when 'FizzBuzz' is correct."
      ],
      keyInsight: "Always check the most specific condition first. 15 = lcm(3,5), so numbers divisible by both must be caught before the individual checks."
    }
  },
  {
    id: 5, slug: "valid-parentheses", title: "Valid Parentheses", difficulty: "Easy",
    category: "Stack", acceptance: "40%", frequency: "Very High",
    tags: ["String", "Stack"],
    description: "Given a string <code>s</code> containing just the characters <code>'('</code>, <code>')'</code>, <code>'{'</code>, <code>'}'</code>, <code>'['</code> and <code>']'</code>, determine if the input string is valid.\n\nAn input string is valid if open brackets are closed by the same type of brackets and in the correct order.",
    examples: [
      { input: 's = "()"', output: "true" },
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" },
    ],
    constraints: ["1 ≤ s.length ≤ 10⁴", "s consists of parentheses only"],
    hint: "Use a stack. Push open brackets, pop and check when you see a closing bracket.",
    boilerplate: {
      python: `def is_valid(s):
    # Your solution here
    pass

print(is_valid("()"))      # Expected: True
print(is_valid("()[]{}")), # Expected: True
print(is_valid("(]"))      # Expected: False`,
      java: `import java.util.*;
public class Solution {
    public boolean isValid(String s) {
        // Your solution here
        return false;
    }
    public static void main(String[] args) {
        Solution sol = new Solution();
        System.out.println(sol.isValid("()"));
        System.out.println(sol.isValid("(]"));
    }
}`,
    },
    solution: {
      python: `def is_valid(s):
    stack = []
    mapping = {')': '(', '}': '{', ']': '['}
    for char in s:
        if char in mapping:
            top = stack.pop() if stack else '#'
            if mapping[char] != top:
                return False
        else:
            stack.append(char)
    return not stack

print(is_valid("()"))      # True
print(is_valid("()[]{}")), # True
print(is_valid("(]"))      # False`,
      java: `import java.util.*;
public class Solution {
    public boolean isValid(String s) {
        Stack<Character> stack = new Stack<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '{' || c == '[') stack.push(c);
            else {
                if (stack.isEmpty()) return false;
                char top = stack.pop();
                if (c == ')' && top != '(') return false;
                if (c == '}' && top != '{') return false;
                if (c == ']' && top != '[') return false;
            }
        }
        return stack.isEmpty();
    }
    public static void main(String[] args) {
        Solution s = new Solution();
        System.out.println(s.isValid("()"));
        System.out.println(s.isValid("(]"));
    }
}`,
    },
    explanation: {
      approach: "Stack (LIFO)",
      complexity: { time: "O(n)", space: "O(n)" },
      steps: [
        "Use a stack to track opening brackets.",
        "When encountering a closing bracket, check if the stack's top matches.",
        "If the stack is empty or the top doesn't match, return false.",
        "After processing all characters, the stack must be empty for a valid string.",
        "A hash map elegantly maps closing → opening brackets for clean lookup."
      ],
      keyInsight: "The stack naturally enforces LIFO ordering — the most recently opened bracket must be closed first, which is exactly what 'properly nested' means."
    }
  },
  {
    id: 6, slug: "max-subarray", title: "Maximum Subarray", difficulty: "Easy",
    category: "Dynamic Programming", acceptance: "50%", frequency: "Very High",
    tags: ["Array", "DP", "Divide and Conquer"],
    description: "Given an integer array <code>nums</code>, find the subarray with the largest sum, and return its sum.",
    examples: [
      { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", output: "6", explanation: "[4,-1,2,1] has the largest sum = 6" },
      { input: "nums = [1]", output: "1" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    hint: "Kadane's Algorithm: track current_sum and max_sum. If current_sum goes negative, reset to 0.",
    boilerplate: {
      python: `def max_subarray(nums):
    # Your solution here
    pass

print(max_subarray([-2,1,-3,4,-1,2,1,-5,4]))  # Expected: 6
print(max_subarray([1]))                         # Expected: 1`,
      java: `public class Solution {
    public int maxSubArray(int[] nums) {
        // Your solution here
        return 0;
    }
    public static void main(String[] args) {
        Solution s = new Solution();
        System.out.println(s.maxSubArray(new int[]{-2,1,-3,4,-1,2,1,-5,4}));
    }
}`,
    },
    solution: {
      python: `def max_subarray(nums):
    max_sum = nums[0]
    current = nums[0]
    for num in nums[1:]:
        current = max(num, current + num)
        max_sum = max(max_sum, current)
    return max_sum

print(max_subarray([-2,1,-3,4,-1,2,1,-5,4]))  # 6
print(max_subarray([1]))                         # 1`,
      java: `public class Solution {
    public int maxSubArray(int[] nums) {
        int max = nums[0], cur = nums[0];
        for (int i = 1; i < nums.length; i++) {
            cur = Math.max(nums[i], cur + nums[i]);
            max = Math.max(max, cur);
        }
        return max;
    }
    public static void main(String[] args) {
        Solution s = new Solution();
        System.out.println(s.maxSubArray(new int[]{-2,1,-3,4,-1,2,1,-5,4}));
    }
}`,
    },
    explanation: {
      approach: "Kadane's Algorithm",
      complexity: { time: "O(n)", space: "O(1)" },
      steps: [
        "Initialize both current_sum and max_sum to nums[0].",
        "For each subsequent element, decide: extend the current subarray or start fresh.",
        "current = max(num, current + num) — if adding the element is worse than starting over, reset.",
        "Update max_sum if current exceeds it.",
        "Single pass, constant space — optimal."
      ],
      keyInsight: "The core insight: if the running sum becomes negative, it can only hurt future subarrays. Starting fresh from the current element is always better."
    }
  },
  {
    id: 7, slug: "climbing-stairs", title: "Climbing Stairs", difficulty: "Easy",
    category: "Dynamic Programming", acceptance: "51%", frequency: "Very High",
    tags: ["Math", "DP", "Memoization"],
    description: "You are climbing a staircase. It takes <code>n</code> steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
    examples: [
      { input: "n = 2", output: "2", explanation: "1+1, 2" },
      { input: "n = 3", output: "3", explanation: "1+1+1, 1+2, 2+1" },
    ],
    constraints: ["1 ≤ n ≤ 45"],
    hint: "This is the Fibonacci sequence. dp[i] = dp[i-1] + dp[i-2].",
    boilerplate: {
      python: `def climb_stairs(n):
    # Your solution here
    pass

print(climb_stairs(2))   # Expected: 2
print(climb_stairs(3))   # Expected: 3
print(climb_stairs(10))  # Expected: 89`,
      java: `public class Solution {
    public int climbStairs(int n) {
        // Your solution here
        return 0;
    }
    public static void main(String[] args) {
        System.out.println(new Solution().climbStairs(10));
    }
}`,
    },
    solution: {
      python: `def climb_stairs(n):
    if n <= 2:
        return n
    a, b = 1, 2
    for _ in range(3, n + 1):
        a, b = b, a + b
    return b

print(climb_stairs(2))   # 2
print(climb_stairs(3))   # 3
print(climb_stairs(10))  # 89`,
      java: `public class Solution {
    public int climbStairs(int n) {
        if (n <= 2) return n;
        int a = 1, b = 2;
        for (int i = 3; i <= n; i++) {
            int c = a + b; a = b; b = c;
        }
        return b;
    }
    public static void main(String[] args) {
        System.out.println(new Solution().climbStairs(10));
    }
}`,
    },
    explanation: {
      approach: "Dynamic Programming (Fibonacci)",
      complexity: { time: "O(n)", space: "O(1)" },
      steps: [
        "Recognize the recurrence: ways(n) = ways(n-1) + ways(n-2).",
        "To reach step n, you came from step n-1 (1 step) or step n-2 (2 steps).",
        "Base cases: 1 step → 1 way, 2 steps → 2 ways.",
        "Use only two variables instead of an array — space optimization.",
        "Roll forward: a becomes old b, b becomes new sum."
      ],
      keyInsight: "This IS the Fibonacci sequence in disguise. The DP table is redundant — we only ever need the last two values."
    }
  },
  {
    id: 8, slug: "best-time-to-buy-stock", title: "Best Time to Buy and Sell Stock", difficulty: "Easy",
    category: "Array", acceptance: "54%", frequency: "Very High",
    tags: ["Array", "DP"],
    description: "You are given an array <code>prices</code> where <code>prices[i]</code> is the price of a stock on day <code>i</code>. You want to maximize profit by choosing a single day to buy and a single day to sell after. Return the maximum profit, or 0 if no profit is possible.",
    examples: [
      { input: "prices = [7,1,5,3,6,4]", output: "5", explanation: "Buy on day 2 (price=1), sell on day 5 (price=6)" },
      { input: "prices = [7,6,4,3,1]", output: "0", explanation: "No profit possible" },
    ],
    constraints: ["1 ≤ prices.length ≤ 10⁵", "0 ≤ prices[i] ≤ 10⁴"],
    hint: "Track the minimum price seen so far. At each step, calculate profit = current - min_price.",
    boilerplate: {
      python: `def max_profit(prices):
    # Your solution here
    pass

print(max_profit([7,1,5,3,6,4]))  # Expected: 5
print(max_profit([7,6,4,3,1]))    # Expected: 0`,
      java: `public class Solution {
    public int maxProfit(int[] prices) {
        // Your solution here
        return 0;
    }
    public static void main(String[] args) {
        System.out.println(new Solution().maxProfit(new int[]{7,1,5,3,6,4}));
    }
}`,
    },
    solution: {
      python: `def max_profit(prices):
    min_price = float('inf')
    max_profit = 0
    for price in prices:
        min_price = min(min_price, price)
        max_profit = max(max_profit, price - min_price)
    return max_profit

print(max_profit([7,1,5,3,6,4]))  # 5
print(max_profit([7,6,4,3,1]))    # 0`,
      java: `public class Solution {
    public int maxProfit(int[] prices) {
        int min = Integer.MAX_VALUE, max = 0;
        for (int p : prices) {
            min = Math.min(min, p);
            max = Math.max(max, p - min);
        }
        return max;
    }
    public static void main(String[] args) {
        System.out.println(new Solution().maxProfit(new int[]{7,1,5,3,6,4}));
    }
}`,
    },
    explanation: {
      approach: "Greedy (Min Tracking)",
      complexity: { time: "O(n)", space: "O(1)" },
      steps: [
        "Track the minimum price seen so far as you scan left to right.",
        "At each day, compute potential profit: current price - min price so far.",
        "Update max_profit if this profit is larger.",
        "The constraint 'buy before sell' is automatically satisfied since min_price is always from an earlier day.",
        "Return 0 if prices only decrease (max_profit stays 0)."
      ],
      keyInsight: "You don't need to track buy/sell dates explicitly. The minimum so far always represents the best possible buy point up to this moment."
    }
  },
  {
    id: 9, slug: "merge-sorted-array", title: "Merge Sorted Array", difficulty: "Easy",
    category: "Array", acceptance: "46%", frequency: "High",
    tags: ["Array", "Two Pointers", "Sorting"],
    description: "You are given two integer arrays <code>nums1</code> and <code>nums2</code>, sorted in non-decreasing order, and integers <code>m</code> and <code>n</code>. Merge <code>nums2</code> into <code>nums1</code> as one sorted array in-place.",
    examples: [
      { input: "nums1=[1,2,3,0,0,0], m=3, nums2=[2,5,6], n=3", output: "[1,2,2,3,5,6]" },
      { input: "nums1=[1], m=1, nums2=[], n=0", output: "[1]" },
    ],
    constraints: ["nums1.length == m + n", "0 ≤ m, n ≤ 200"],
    hint: "Merge from the back to avoid overwriting elements in nums1.",
    boilerplate: {
      python: `def merge(nums1, m, nums2, n):
    # Your solution here (modify nums1 in-place)
    pass

nums1 = [1,2,3,0,0,0]
merge(nums1, 3, [2,5,6], 3)
print(nums1)  # Expected: [1,2,2,3,5,6]`,
      java: `public class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        // Your solution here
    }
    public static void main(String[] args) {
        int[] nums1 = {1,2,3,0,0,0};
        new Solution().merge(nums1, 3, new int[]{2,5,6}, 3);
        System.out.println(java.util.Arrays.toString(nums1));
    }
}`,
    },
    solution: {
      python: `def merge(nums1, m, nums2, n):
    i, j, k = m - 1, n - 1, m + n - 1
    while i >= 0 and j >= 0:
        if nums1[i] > nums2[j]:
            nums1[k] = nums1[i]; i -= 1
        else:
            nums1[k] = nums2[j]; j -= 1
        k -= 1
    while j >= 0:
        nums1[k] = nums2[j]; j -= 1; k -= 1

nums1 = [1,2,3,0,0,0]
merge(nums1, 3, [2,5,6], 3)
print(nums1)  # [1,2,2,3,5,6]`,
      java: `public class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        int i = m-1, j = n-1, k = m+n-1;
        while (i >= 0 && j >= 0)
            nums1[k--] = (nums1[i] > nums2[j]) ? nums1[i--] : nums2[j--];
        while (j >= 0) nums1[k--] = nums2[j--];
    }
    public static void main(String[] args) {
        int[] nums1 = {1,2,3,0,0,0};
        new Solution().merge(nums1, 3, new int[]{2,5,6}, 3);
        System.out.println(java.util.Arrays.toString(nums1));
    }
}`,
    },
    explanation: {
      approach: "Three Pointers (Merge from Back)",
      complexity: { time: "O(m+n)", space: "O(1)" },
      steps: [
        "Place three pointers: i at end of nums1's real elements, j at end of nums2, k at end of nums1 total.",
        "Compare nums1[i] and nums2[j], place the larger at nums1[k].",
        "Move the corresponding pointer and k backward.",
        "If nums2 has remaining elements, copy them — nums1 leftovers are already in place.",
        "Going backward avoids overwriting unprocessed elements in nums1."
      ],
      keyInsight: "Merging forward would require shifting elements. Merging backward uses the empty space at the end of nums1 as a buffer — elegant O(1) space solution."
    }
  },
  {
    id: 10, slug: "single-number", title: "Single Number", difficulty: "Easy",
    category: "Bit Manipulation", acceptance: "70%", frequency: "High",
    tags: ["Array", "Bit Manipulation"],
    description: "Given a non-empty array of integers <code>nums</code>, every element appears twice except for one. Find that single one.\n\nYou must implement a solution with linear runtime complexity and use only constant extra space.",
    examples: [
      { input: "nums = [2,2,1]", output: "1" },
      { input: "nums = [4,1,2,1,2]", output: "4" },
    ],
    constraints: ["1 ≤ nums.length ≤ 3×10⁴", "Each element appears twice except one"],
    hint: "XOR of a number with itself is 0. XOR all elements together.",
    boilerplate: {
      python: `def single_number(nums):
    # Your solution here (O(n) time, O(1) space)
    pass

print(single_number([2,2,1]))        # Expected: 1
print(single_number([4,1,2,1,2]))    # Expected: 4`,
      java: `public class Solution {
    public int singleNumber(int[] nums) {
        // Your solution here
        return 0;
    }
    public static void main(String[] args) {
        System.out.println(new Solution().singleNumber(new int[]{4,1,2,1,2}));
    }
}`,
    },
    solution: {
      python: `def single_number(nums):
    result = 0
    for n in nums:
        result ^= n
    return result

print(single_number([2,2,1]))        # 1
print(single_number([4,1,2,1,2]))    # 4`,
      java: `public class Solution {
    public int singleNumber(int[] nums) {
        int res = 0;
        for (int n : nums) res ^= n;
        return res;
    }
    public static void main(String[] args) {
        System.out.println(new Solution().singleNumber(new int[]{4,1,2,1,2}));
    }
}`,
    },
    explanation: {
      approach: "XOR Bit Manipulation",
      complexity: { time: "O(n)", space: "O(1)" },
      steps: [
        "XOR has two key properties: a ^ a = 0 (self-cancellation) and a ^ 0 = a (identity).",
        "XOR is also commutative and associative, so order doesn't matter.",
        "XOR all elements together — paired elements cancel out to 0.",
        "The single unpaired element remains as the result.",
        "No extra memory needed — result variable accumulates the XOR."
      ],
      keyInsight: "This exploits XOR's self-inverse property. All duplicates cancel each other, leaving only the unique element. Elegantly satisfies both O(n) time and O(1) space constraints."
    }
  },
  // ── Medium (10) ────────────────────────────────────────────────────────────
  {
    id: 11, slug: "longest-substring", title: "Longest Substring Without Repeating Characters", difficulty: "Medium",
    category: "Sliding Window", acceptance: "33%", frequency: "Very High",
    tags: ["Hash Table", "String", "Sliding Window"],
    description: "Given a string <code>s</code>, find the length of the longest substring without repeating characters.",
    examples: [
      { input: 's = "abcabcbb"', output: "3", explanation: "The answer is 'abc' with length 3" },
      { input: 's = "bbbbb"', output: "1" },
    ],
    constraints: ["0 ≤ s.length ≤ 5×10⁴", "s consists of English letters, digits, symbols and spaces"],
    hint: "Sliding window with a set. Shrink the window from the left when a duplicate is found.",
    boilerplate: {
      python: `def length_of_longest_substring(s):
    # Your solution here
    pass

print(length_of_longest_substring("abcabcbb"))  # Expected: 3
print(length_of_longest_substring("pwwkew"))    # Expected: 3`,
      java: `import java.util.*;
public class Solution {
    public int lengthOfLongestSubstring(String s) {
        // Your solution here
        return 0;
    }
    public static void main(String[] args) {
        System.out.println(new Solution().lengthOfLongestSubstring("abcabcbb"));
    }
}`,
    },
    solution: {
      python: `def length_of_longest_substring(s):
    seen = {}
    left = max_len = 0
    for right, char in enumerate(s):
        if char in seen and seen[char] >= left:
            left = seen[char] + 1
        seen[char] = right
        max_len = max(max_len, right - left + 1)
    return max_len

print(length_of_longest_substring("abcabcbb"))  # 3
print(length_of_longest_substring("pwwkew"))    # 3`,
      java: `import java.util.*;
public class Solution {
    public int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> map = new HashMap<>();
        int left = 0, max = 0;
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            if (map.containsKey(c) && map.get(c) >= left)
                left = map.get(c) + 1;
            map.put(c, r);
            max = Math.max(max, r - left + 1);
        }
        return max;
    }
    public static void main(String[] args) {
        System.out.println(new Solution().lengthOfLongestSubstring("abcabcbb"));
    }
}`,
    },
    explanation: {
      approach: "Sliding Window + Hash Map",
      complexity: { time: "O(n)", space: "O(min(m,n))" },
      steps: [
        "Maintain a window [left, right] and a map of character → last seen index.",
        "Expand right pointer each iteration.",
        "If current char was seen and is within the current window, jump left past it.",
        "Window size = right - left + 1; track the maximum.",
        "The map optimization avoids shrinking one step at a time — O(n) guaranteed."
      ],
      keyInsight: "The key optimization vs naive sliding window: instead of shrinking step by step, jump left directly to the position after the duplicate. This ensures every character is visited at most twice."
    }
  },
  {
    id: 12, slug: "add-two-numbers", title: "Add Two Numbers", difficulty: "Medium",
    category: "Linked List", acceptance: "39%", frequency: "Very High",
    tags: ["Linked List", "Math", "Recursion"],
    description: "You are given two non-empty linked lists representing two non-negative integers stored in reverse order. Add the two numbers and return the sum as a linked list.",
    examples: [
      { input: "l1 = [2,4,3], l2 = [5,6,4]", output: "[7,0,8]", explanation: "342 + 465 = 807" },
      { input: "l1 = [0], l2 = [0]", output: "[0]" },
    ],
    constraints: ["1 ≤ number of nodes ≤ 100", "0 ≤ Node.val ≤ 9"],
    hint: "Simulate digit-by-digit addition with a carry variable. Don't forget the final carry.",
    boilerplate: {
      python: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def add_two_numbers(l1, l2):
    # Your solution here
    pass`,
      java: `public class Solution {
    static class ListNode { int val; ListNode next; ListNode(int v){val=v;} }
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        // Your solution here
        return null;
    }
}`,
    },
    solution: {
      python: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val; self.next = next

def add_two_numbers(l1, l2):
    dummy = ListNode(0)
    curr = dummy
    carry = 0
    while l1 or l2 or carry:
        val = carry
        if l1: val += l1.val; l1 = l1.next
        if l2: val += l2.val; l2 = l2.next
        carry, val = divmod(val, 10)
        curr.next = ListNode(val)
        curr = curr.next
    return dummy.next`,
      java: `public class Solution {
    static class ListNode { int val; ListNode next; ListNode(int v){val=v;} }
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0), cur = dummy;
        int carry = 0;
        while (l1 != null || l2 != null || carry != 0) {
            int sum = carry;
            if (l1 != null) { sum += l1.val; l1 = l1.next; }
            if (l2 != null) { sum += l2.val; l2 = l2.next; }
            carry = sum / 10;
            cur.next = new ListNode(sum % 10);
            cur = cur.next;
        }
        return dummy.next;
    }
}`,
    },
    explanation: {
      approach: "Simulation with Carry",
      complexity: { time: "O(max(m,n))", space: "O(max(m,n))" },
      steps: [
        "Use a dummy head node to simplify result list construction.",
        "Traverse both lists simultaneously, adding digits and carry.",
        "carry = sum / 10, digit = sum % 10 — standard decimal arithmetic.",
        "Continue while either list has nodes OR there's a remaining carry.",
        "The final carry check handles cases like 5+5=10 where extra digit is needed."
      ],
      keyInsight: "The lists are already in reverse order (least significant digit first), which matches how addition propagates carry — no reversal needed."
    }
  },
  {
    id: 13, slug: "group-anagrams", title: "Group Anagrams", difficulty: "Medium",
    category: "Hash Table", acceptance: "65%", frequency: "Very High",
    tags: ["Array", "Hash Table", "String", "Sorting"],
    description: "Given an array of strings <code>strs</code>, group the anagrams together. You can return the answer in any order.",
    examples: [
      { input: 'strs = ["eat","tea","tan","ate","nat","bat"]', output: '[["bat"],["nat","tan"],["ate","eat","tea"]]' },
    ],
    constraints: ["1 ≤ strs.length ≤ 10⁴", "0 ≤ strs[i].length ≤ 100"],
    hint: "Sort each string to get its canonical form. Use the sorted string as a hash map key.",
    boilerplate: {
      python: `from collections import defaultdict

def group_anagrams(strs):
    # Your solution here
    pass

print(group_anagrams(["eat","tea","tan","ate","nat","bat"]))`,
      java: `import java.util.*;
public class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        // Your solution here
        return new ArrayList<>();
    }
    public static void main(String[] args) {
        System.out.println(new Solution().groupAnagrams(new String[]{"eat","tea","tan","ate","nat","bat"}));
    }
}`,
    },
    solution: {
      python: `from collections import defaultdict

def group_anagrams(strs):
    groups = defaultdict(list)
    for s in strs:
        key = tuple(sorted(s))
        groups[key].append(s)
    return list(groups.values())

print(group_anagrams(["eat","tea","tan","ate","nat","bat"]))`,
      java: `import java.util.*;
public class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> map = new HashMap<>();
        for (String s : strs) {
            char[] c = s.toCharArray(); Arrays.sort(c);
            String key = new String(c);
            map.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
        }
        return new ArrayList<>(map.values());
    }
    public static void main(String[] args) {
        System.out.println(new Solution().groupAnagrams(new String[]{"eat","tea","tan","ate","nat","bat"}));
    }
}`,
    },
    explanation: {
      approach: "Hash Map with Sorted Key",
      complexity: { time: "O(n·k·log k)", space: "O(n·k)" },
      steps: [
        "Anagrams share the same characters — sorting them produces the same string.",
        "Use the sorted string as a canonical key in a hash map.",
        "Group all original strings under their canonical key.",
        "Return the map's values as the grouped result.",
        "Alternative: use a 26-element character frequency array as key — O(n·k) time."
      ],
      keyInsight: "The canonical form (sorted string) acts as a fingerprint. All anagrams have the same fingerprint, making grouping trivial with a hash map."
    }
  },
  {
    id: 14, slug: "binary-tree-level-order", title: "Binary Tree Level Order Traversal", difficulty: "Medium",
    category: "Tree", acceptance: "64%", frequency: "Very High",
    tags: ["Tree", "BFS", "Binary Tree"],
    description: "Given the root of a binary tree, return the level order traversal of its nodes' values (i.e., from left to right, level by level).",
    examples: [
      { input: "root = [3,9,20,null,null,15,7]", output: "[[3],[9,20],[15,7]]" },
    ],
    constraints: ["0 ≤ number of nodes ≤ 2000", "-1000 ≤ Node.val ≤ 1000"],
    hint: "Use a queue (BFS). At each level, process exactly queue.size() nodes.",
    boilerplate: {
      python: `from collections import deque

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val; self.left = left; self.right = right

def level_order(root):
    # Your solution here
    pass`,
      java: `import java.util.*;
public class Solution {
    static class TreeNode { int val; TreeNode left, right; TreeNode(int v){val=v;} }
    public List<List<Integer>> levelOrder(TreeNode root) {
        // Your solution here
        return new ArrayList<>();
    }
}`,
    },
    solution: {
      python: `from collections import deque

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val; self.left = left; self.right = right

def level_order(root):
    if not root: return []
    result, queue = [], deque([root])
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left: queue.append(node.left)
            if node.right: queue.append(node.right)
        result.append(level)
    return result`,
      java: `import java.util.*;
public class Solution {
    static class TreeNode { int val; TreeNode left, right; TreeNode(int v){val=v;} }
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);
        while (!q.isEmpty()) {
            List<Integer> level = new ArrayList<>();
            int size = q.size();
            for (int i = 0; i < size; i++) {
                TreeNode n = q.poll();
                level.add(n.val);
                if (n.left != null) q.add(n.left);
                if (n.right != null) q.add(n.right);
            }
            res.add(level);
        }
        return res;
    }
}`,
    },
    explanation: {
      approach: "BFS with Queue",
      complexity: { time: "O(n)", space: "O(n)" },
      steps: [
        "Initialize a queue with the root node.",
        "At each iteration, capture queue.size() — this is exactly one level's worth of nodes.",
        "Process that many nodes, collecting their values into a level list.",
        "Push each node's children into the queue for the next level.",
        "Append the level list to results and repeat."
      ],
      keyInsight: "The trick is snapshotting queue.size() before processing — this freezes the current level's count, letting you batch-process level by level without a level separator."
    }
  },
  {
    id: 15, slug: "number-of-islands", title: "Number of Islands", difficulty: "Medium",
    category: "Graph", acceptance: "56%", frequency: "Very High",
    tags: ["Array", "DFS", "BFS", "Union Find"],
    description: 'Given an m×n 2D binary grid of \'1\'s (land) and \'0\'s (water), return the number of islands.\n\nAn island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically.',
    examples: [
      { input: 'grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', output: "1" },
    ],
    constraints: ["m == grid.length", "n == grid[i].length", "1 ≤ m, n ≤ 300"],
    hint: "DFS from every unvisited '1'. Mark visited cells as '0' to avoid revisiting.",
    boilerplate: {
      python: `def num_islands(grid):
    # Your solution here
    pass

grid = [["1","1","0"],["1","0","0"],["0","0","1"]]
print(num_islands(grid))  # Expected: 2`,
      java: `public class Solution {
    public int numIslands(char[][] grid) {
        // Your solution here
        return 0;
    }
    public static void main(String[] args) {
        char[][] g = {{'1','1','0'},{'1','0','0'},{'0','0','1'}};
        System.out.println(new Solution().numIslands(g));
    }
}`,
    },
    solution: {
      python: `def num_islands(grid):
    if not grid: return 0
    count = 0
    def dfs(r, c):
        if r < 0 or c < 0 or r >= len(grid) or c >= len(grid[0]) or grid[r][c] != '1':
            return
        grid[r][c] = '0'
        dfs(r+1,c); dfs(r-1,c); dfs(r,c+1); dfs(r,c-1)
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == '1':
                dfs(r, c)
                count += 1
    return count`,
      java: `public class Solution {
    public int numIslands(char[][] grid) {
        int count = 0;
        for (int r = 0; r < grid.length; r++)
            for (int c = 0; c < grid[0].length; c++)
                if (grid[r][c] == '1') { dfs(grid,r,c); count++; }
        return count;
    }
    void dfs(char[][] g, int r, int c) {
        if (r<0||c<0||r>=g.length||c>=g[0].length||g[r][c]!='1') return;
        g[r][c]='0';
        dfs(g,r+1,c); dfs(g,r-1,c); dfs(g,r,c+1); dfs(g,r,c-1);
    }
}`,
    },
    explanation: {
      approach: "DFS Flood Fill",
      complexity: { time: "O(m×n)", space: "O(m×n)" },
      steps: [
        "Scan every cell in the grid.",
        "When a '1' is found, increment island count and launch DFS.",
        "DFS marks all connected '1's as '0' (visited) — flood fill.",
        "The four-directional DFS explores the entire island.",
        "After DFS, only new unvisited islands remain as '1' — no double-counting."
      ],
      keyInsight: "Mutating the grid to mark visited cells eliminates the need for a separate visited array. The flood fill 'sinks' the island so it's counted exactly once."
    }
  },
  {
    id: 16, slug: "coin-change", title: "Coin Change", difficulty: "Medium",
    category: "Dynamic Programming", acceptance: "41%", frequency: "Very High",
    tags: ["Array", "DP", "BFS"],
    description: "You are given an integer array <code>coins</code> representing coins of different denominations and an integer <code>amount</code>. Return the fewest number of coins needed to make up that amount. If it cannot be achieved, return -1.",
    examples: [
      { input: "coins = [1,5,11], amount = 11", output: "1" },
      { input: "coins = [2], amount = 3", output: "-1" },
    ],
    constraints: ["1 ≤ coins.length ≤ 12", "0 ≤ amount ≤ 10⁴"],
    hint: "Bottom-up DP. dp[i] = minimum coins to make amount i. Initialize with infinity.",
    boilerplate: {
      python: `def coin_change(coins, amount):
    # Your solution here
    pass

print(coin_change([1,5,11], 11))  # Expected: 1
print(coin_change([2], 3))        # Expected: -1`,
      java: `public class Solution {
    public int coinChange(int[] coins, int amount) {
        // Your solution here
        return -1;
    }
    public static void main(String[] args) {
        System.out.println(new Solution().coinChange(new int[]{1,5,11}, 11));
    }
}`,
    },
    solution: {
      python: `def coin_change(coins, amount):
    dp = [float('inf')] * (amount + 1)
    dp[0] = 0
    for i in range(1, amount + 1):
        for coin in coins:
            if coin <= i:
                dp[i] = min(dp[i], dp[i - coin] + 1)
    return dp[amount] if dp[amount] != float('inf') else -1

print(coin_change([1,5,11], 11))  # 1
print(coin_change([2], 3))        # -1`,
      java: `public class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        java.util.Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int i = 1; i <= amount; i++)
            for (int c : coins)
                if (c <= i) dp[i] = Math.min(dp[i], dp[i-c]+1);
        return dp[amount] > amount ? -1 : dp[amount];
    }
}`,
    },
    explanation: {
      approach: "Bottom-Up Dynamic Programming",
      complexity: { time: "O(amount × coins)", space: "O(amount)" },
      steps: [
        "Create dp array of size amount+1, initialize to infinity (unreachable).",
        "Base case: dp[0] = 0 — zero coins needed for amount 0.",
        "For each amount i from 1 to target, try all coins.",
        "If coin ≤ i: dp[i] = min(dp[i], dp[i-coin] + 1).",
        "If dp[amount] is still infinity, return -1 (impossible)."
      ],
      keyInsight: "This is the unbounded knapsack pattern. Each subproblem 'what's the min coins for amount i?' builds on smaller solved subproblems — classic optimal substructure."
    }
  },
  {
    id: 17, slug: "top-k-frequent", title: "Top K Frequent Elements", difficulty: "Medium",
    category: "Heap", acceptance: "64%", frequency: "Very High",
    tags: ["Array", "Hash Table", "Heap", "Bucket Sort"],
    description: "Given an integer array <code>nums</code> and an integer <code>k</code>, return the <code>k</code> most frequent elements. You may return the answer in any order.",
    examples: [
      { input: "nums = [1,1,1,2,2,3], k = 2", output: "[1,2]" },
      { input: "nums = [1], k = 1", output: "[1]" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "k is valid"],
    hint: "Count frequencies with a hash map, then use a min-heap of size k or bucket sort.",
    boilerplate: {
      python: `from collections import Counter
import heapq

def top_k_frequent(nums, k):
    # Your solution here
    pass

print(top_k_frequent([1,1,1,2,2,3], 2))  # Expected: [1, 2]`,
      java: `import java.util.*;
public class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        // Your solution here
        return new int[]{};
    }
    public static void main(String[] args) {
        System.out.println(Arrays.toString(new Solution().topKFrequent(new int[]{1,1,1,2,2,3},2)));
    }
}`,
    },
    solution: {
      python: `from collections import Counter
import heapq

def top_k_frequent(nums, k):
    count = Counter(nums)
    return heapq.nlargest(k, count.keys(), key=count.get)

print(top_k_frequent([1,1,1,2,2,3], 2))  # [1, 2]`,
      java: `import java.util.*;
public class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer,Integer> count = new HashMap<>();
        for (int n : nums) count.merge(n, 1, Integer::sum);
        PriorityQueue<Integer> heap = new PriorityQueue<>(Comparator.comparingInt(count::get));
        for (int n : count.keySet()) {
            heap.offer(n);
            if (heap.size() > k) heap.poll();
        }
        int[] res = new int[k];
        for (int i = k-1; i >= 0; i--) res[i] = heap.poll();
        return res;
    }
}`,
    },
    explanation: {
      approach: "Min-Heap of Size K",
      complexity: { time: "O(n log k)", space: "O(n)" },
      steps: [
        "Count frequencies using a hash map — O(n).",
        "Use a min-heap of maximum size k.",
        "Push each unique element; if heap exceeds k, pop the minimum frequency element.",
        "After processing all elements, heap contains the k most frequent.",
        "Alternative: bucket sort by frequency achieves O(n) time."
      ],
      keyInsight: "A min-heap of size k efficiently maintains the 'top k' by evicting the smallest whenever capacity is exceeded — O(n log k) beats sorting all elements O(n log n)."
    }
  },
  {
    id: 18, slug: "rotate-matrix", title: "Rotate Image", difficulty: "Medium",
    category: "Array", acceptance: "72%", frequency: "High",
    tags: ["Array", "Math", "Matrix"],
    description: "You are given an n×n 2D matrix representing an image. Rotate the image by 90 degrees clockwise in-place.",
    examples: [
      { input: "matrix = [[1,2,3],[4,5,6],[7,8,9]]", output: "[[7,4,1],[8,5,2],[9,6,3]]" },
    ],
    constraints: ["n == matrix.length == matrix[i].length", "1 ≤ n ≤ 20"],
    hint: "Transpose the matrix, then reverse each row.",
    boilerplate: {
      python: `def rotate(matrix):
    # Your solution here (in-place)
    pass

m = [[1,2,3],[4,5,6],[7,8,9]]
rotate(m)
print(m)  # Expected: [[7,4,1],[8,5,2],[9,6,3]]`,
      java: `public class Solution {
    public void rotate(int[][] m) {
        // Your solution here
    }
    public static void main(String[] args) {
        int[][] m = {{1,2,3},{4,5,6},{7,8,9}};
        new Solution().rotate(m);
        System.out.println(java.util.Arrays.deepToString(m));
    }
}`,
    },
    solution: {
      python: `def rotate(matrix):
    n = len(matrix)
    for i in range(n):
        for j in range(i+1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
    for row in matrix:
        row.reverse()

m = [[1,2,3],[4,5,6],[7,8,9]]
rotate(m)
print(m)  # [[7,4,1],[8,5,2],[9,6,3]]`,
      java: `public class Solution {
    public void rotate(int[][] m) {
        int n = m.length;
        for (int i=0;i<n;i++) for (int j=i+1;j<n;j++){int t=m[i][j];m[i][j]=m[j][i];m[j][i]=t;}
        for (int[] row : m) { int l=0,r=row.length-1; while(l<r){int t=row[l];row[l]=row[r];row[r]=t;l++;r--;} }
    }
}`,
    },
    explanation: {
      approach: "Transpose + Reverse",
      complexity: { time: "O(n²)", space: "O(1)" },
      steps: [
        "Step 1: Transpose the matrix — swap matrix[i][j] with matrix[j][i] for all i < j.",
        "Step 2: Reverse each row horizontally.",
        "These two operations combined produce a 90° clockwise rotation.",
        "No extra matrix needed — pure in-place swaps.",
        "Verify with a small example: [1,2,3] → transpose → column → reverse → [7,4,1]."
      ],
      keyInsight: "90° clockwise rotation = transpose + reverse rows. Counterclockwise = transpose + reverse columns. These decompositions make in-place rotation elegant."
    }
  },
  {
    id: 19, slug: "product-of-array-except-self", title: "Product of Array Except Self", difficulty: "Medium",
    category: "Array", acceptance: "64%", frequency: "Very High",
    tags: ["Array", "Prefix Sum"],
    description: "Given an integer array <code>nums</code>, return an array <code>answer</code> such that <code>answer[i]</code> is equal to the product of all elements of <code>nums</code> except <code>nums[i]</code>.\n\nThe solution must run in O(n) time and without using division.",
    examples: [
      { input: "nums = [1,2,3,4]", output: "[24,12,8,6]" },
    ],
    constraints: ["2 ≤ nums.length ≤ 10⁵", "Division is NOT allowed"],
    hint: "Use prefix products from the left and suffix products from the right.",
    boilerplate: {
      python: `def product_except_self(nums):
    # Your solution here (no division allowed)
    pass

print(product_except_self([1,2,3,4]))  # Expected: [24, 12, 8, 6]`,
      java: `public class Solution {
    public int[] productExceptSelf(int[] nums) {
        // Your solution here
        return new int[]{};
    }
    public static void main(String[] args) {
        System.out.println(java.util.Arrays.toString(new Solution().productExceptSelf(new int[]{1,2,3,4})));
    }
}`,
    },
    solution: {
      python: `def product_except_self(nums):
    n = len(nums)
    result = [1] * n
    prefix = 1
    for i in range(n):
        result[i] = prefix
        prefix *= nums[i]
    suffix = 1
    for i in range(n-1, -1, -1):
        result[i] *= suffix
        suffix *= nums[i]
    return result

print(product_except_self([1,2,3,4]))  # [24, 12, 8, 6]`,
      java: `public class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] res = new int[n];
        res[0] = 1;
        for (int i=1;i<n;i++) res[i]=res[i-1]*nums[i-1];
        int suf=1;
        for (int i=n-1;i>=0;i--){res[i]*=suf;suf*=nums[i];}
        return res;
    }
}`,
    },
    explanation: {
      approach: "Prefix & Suffix Products",
      complexity: { time: "O(n)", space: "O(1)" },
      steps: [
        "First pass (left to right): result[i] = product of all elements to the LEFT of i.",
        "Second pass (right to left): multiply result[i] by product of all elements to the RIGHT of i.",
        "Two running accumulators replace separate prefix/suffix arrays — O(1) extra space.",
        "answer[i] = leftProduct[i] × rightProduct[i] — product of everything except nums[i].",
        "Division would fail with zeros; this approach handles zeros naturally."
      ],
      keyInsight: "answer[i] needs everything except index i — that's left of i × right of i. Two passes compute both without division or extra arrays."
    }
  },
  {
    id: 20, slug: "lru-cache", title: "LRU Cache", difficulty: "Medium",
    category: "Design", acceptance: "41%", frequency: "Very High",
    tags: ["Hash Table", "Linked List", "Design"],
    description: "Design a data structure that follows the Least Recently Used (LRU) cache constraints.\n\nImplement <code>LRUCache(capacity)</code>, <code>get(key)</code> and <code>put(key, value)</code>. Both operations must run in O(1) average time.",
    examples: [
      { input: 'cache = LRUCache(2)\nput(1,1), put(2,2), get(1)→1\nput(3,3) (evicts key 2)\nget(2)→-1', output: "[-1 returned for evicted key]" },
    ],
    constraints: ["1 ≤ capacity ≤ 3000", "0 ≤ key, value ≤ 10⁴"],
    hint: "Use a doubly linked list + hash map. Maintain head (most recent) and tail (least recent).",
    boilerplate: {
      python: `class LRUCache:
    def __init__(self, capacity: int):
        # Initialize your data structure here
        pass
    
    def get(self, key: int) -> int:
        # Return value if exists, else -1
        pass
    
    def put(self, key: int, value: int) -> None:
        # Update or insert key-value pair
        pass

cache = LRUCache(2)
cache.put(1,1); cache.put(2,2)
print(cache.get(1))    # Expected: 1
cache.put(3,3)
print(cache.get(2))    # Expected: -1`,
      java: `import java.util.*;
public class LRUCache {
    public LRUCache(int capacity) {
        // Initialize here
    }
    public int get(int key) {
        // Your solution here
        return -1;
    }
    public void put(int key, int value) {
        // Your solution here
    }
}`,
    },
    solution: {
      python: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.cache = OrderedDict()
        self.cap = capacity
    def get(self, key):
        if key not in self.cache: return -1
        self.cache.move_to_end(key)
        return self.cache[key]
    def put(self, key, value):
        if key in self.cache: self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.cap:
            self.cache.popitem(last=False)`,
      java: `import java.util.*;
public class LRUCache {
    int cap;
    LinkedHashMap<Integer,Integer> map;
    public LRUCache(int capacity) {
        cap = capacity;
        map = new LinkedHashMap<>(cap, 0.75f, true);
    }
    public int get(int key) { return map.getOrDefault(key,-1); }
    public void put(int key, int value) {
        map.put(key,value);
        if (map.size()>cap) map.remove(map.entrySet().iterator().next().getKey());
    }
}`,
    },
    explanation: {
      approach: "OrderedDict / LinkedHashMap",
      complexity: { time: "O(1) per operation", space: "O(capacity)" },
      steps: [
        "An OrderedDict (Python) or LinkedHashMap (Java) combines a hash map and a doubly linked list.",
        "get: if key exists, move to end (most recently used), return value.",
        "put: if key exists, update and move to end. If new, insert at end.",
        "If over capacity, evict from the front (least recently used).",
        "All operations are O(1) due to the combined data structure."
      ],
      keyInsight: "The classic manual implementation uses a doubly linked list + hash map. The head holds LRU, tail holds MRU. move_to_end and evict_from_front are O(1) pointer operations."
    }
  },
  // ── Hard (10) ──────────────────────────────────────────────────────────────
  {
    id: 21, slug: "median-of-two-sorted-arrays", title: "Median of Two Sorted Arrays", difficulty: "Hard",
    category: "Binary Search", acceptance: "37%", frequency: "Very High",
    tags: ["Array", "Binary Search", "Divide and Conquer"],
    description: "Given two sorted arrays <code>nums1</code> and <code>nums2</code> of size <code>m</code> and <code>n</code>, return the median of the two sorted arrays.\n\nThe overall run time complexity must be O(log(m+n)).",
    examples: [
      { input: "nums1 = [1,3], nums2 = [2]", output: "2.00000" },
      { input: "nums1 = [1,2], nums2 = [3,4]", output: "2.50000" },
    ],
    constraints: ["0 ≤ m,n ≤ 1000", "O(log(m+n)) required"],
    hint: "Binary search on the smaller array. Find a partition such that left halves have correct elements.",
    boilerplate: {
      python: `def find_median_sorted_arrays(nums1, nums2):
    # Your solution here — must be O(log(m+n))
    pass

print(find_median_sorted_arrays([1,3],[2]))    # Expected: 2.0
print(find_median_sorted_arrays([1,2],[3,4]))  # Expected: 2.5`,
      java: `public class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        // Your solution here
        return 0.0;
    }
    public static void main(String[] args) {
        System.out.println(new Solution().findMedianSortedArrays(new int[]{1,3},new int[]{2}));
    }
}`,
    },
    solution: {
      python: `def find_median_sorted_arrays(nums1, nums2):
    if len(nums1) > len(nums2):
        nums1, nums2 = nums2, nums1
    m, n = len(nums1), len(nums2)
    lo, hi = 0, m
    while lo <= hi:
        i = (lo + hi) // 2
        j = (m + n + 1) // 2 - i
        maxL1 = float('-inf') if i == 0 else nums1[i-1]
        minR1 = float('inf') if i == m else nums1[i]
        maxL2 = float('-inf') if j == 0 else nums2[j-1]
        minR2 = float('inf') if j == n else nums2[j]
        if maxL1 <= minR2 and maxL2 <= minR1:
            if (m+n) % 2 == 1: return float(max(maxL1,maxL2))
            return (max(maxL1,maxL2) + min(minR1,minR2)) / 2.0
        elif maxL1 > minR2: hi = i - 1
        else: lo = i + 1`,
      java: `public class Solution {
    public double findMedianSortedArrays(int[] a, int[] b) {
        if (a.length > b.length) return findMedianSortedArrays(b,a);
        int m=a.length, n=b.length, lo=0, hi=m;
        while (lo<=hi) {
            int i=(lo+hi)/2, j=(m+n+1)/2-i;
            int mL1=i==0?Integer.MIN_VALUE:a[i-1];
            int mR1=i==m?Integer.MAX_VALUE:a[i];
            int mL2=j==0?Integer.MIN_VALUE:b[j-1];
            int mR2=j==n?Integer.MAX_VALUE:b[j];
            if (mL1<=mR2&&mL2<=mR1) {
                if ((m+n)%2==1) return Math.max(mL1,mL2);
                return (Math.max(mL1,mL2)+Math.min(mR1,mR2))/2.0;
            } else if (mL1>mR2) hi=i-1; else lo=i+1;
        }
        return 0;
    }
}`,
    },
    explanation: {
      approach: "Binary Search on Partition",
      complexity: { time: "O(log(min(m,n)))", space: "O(1)" },
      steps: [
        "Always binary search on the smaller array for efficiency.",
        "Find partition i in nums1 and j=(m+n+1)/2-i in nums2 such that left half has (m+n+1)/2 elements.",
        "Valid partition: maxLeft1 ≤ minRight2 AND maxLeft2 ≤ minRight1.",
        "If odd total, median = max of left halves. If even, average of max-left and min-right.",
        "Adjust binary search bounds based on which constraint fails."
      ],
      keyInsight: "The median partitions the combined array into two equal halves. Binary search finds the right partition point without merging — O(log min(m,n))."
    }
  },
  {
    id: 22, slug: "trapping-rain-water", title: "Trapping Rain Water", difficulty: "Hard",
    category: "Two Pointers", acceptance: "60%", frequency: "Very High",
    tags: ["Array", "Two Pointers", "Stack", "DP"],
    description: "Given <code>n</code> non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.",
    examples: [
      { input: "height = [0,1,0,2,1,0,1,3,2,1,2,1]", output: "6" },
      { input: "height = [4,2,0,3,2,5]", output: "9" },
    ],
    constraints: ["n == height.length", "0 ≤ height[i] ≤ 10⁴"],
    hint: "Two pointer approach: track max_left and max_right. Water at position i = min(max_left, max_right) - height[i].",
    boilerplate: {
      python: `def trap(height):
    # Your solution here
    pass

print(trap([0,1,0,2,1,0,1,3,2,1,2,1]))  # Expected: 6
print(trap([4,2,0,3,2,5]))               # Expected: 9`,
      java: `public class Solution {
    public int trap(int[] height) {
        // Your solution here
        return 0;
    }
    public static void main(String[] args){
        System.out.println(new Solution().trap(new int[]{0,1,0,2,1,0,1,3,2,1,2,1}));
    }
}`,
    },
    solution: {
      python: `def trap(height):
    if not height: return 0
    left, right = 0, len(height) - 1
    max_left = max_right = water = 0
    while left < right:
        if height[left] < height[right]:
            if height[left] >= max_left: max_left = height[left]
            else: water += max_left - height[left]
            left += 1
        else:
            if height[right] >= max_right: max_right = height[right]
            else: water += max_right - height[right]
            right -= 1
    return water`,
      java: `public class Solution {
    public int trap(int[] h) {
        int l=0,r=h.length-1,ml=0,mr=0,water=0;
        while(l<r){
            if(h[l]<h[r]){if(h[l]>=ml)ml=h[l];else water+=ml-h[l];l++;}
            else{if(h[r]>=mr)mr=h[r];else water+=mr-h[r];r--;}
        }
        return water;
    }
}`,
    },
    explanation: {
      approach: "Two Pointers",
      complexity: { time: "O(n)", space: "O(1)" },
      steps: [
        "Water at position i = min(max_left, max_right) - height[i].",
        "Use two pointers. The side with smaller height is the bottleneck.",
        "Process the smaller-height pointer: if its max is larger than current height, add water.",
        "Update max_left or max_right as needed.",
        "Move the processed pointer inward."
      ],
      keyInsight: "We process the lower side because water at that position is determined by its own max (not the other side's — the other side is guaranteed to be at least as tall)."
    }
  },
  {
    id: 23, slug: "word-ladder", title: "Word Ladder", difficulty: "Hard",
    category: "Graph", acceptance: "36%", frequency: "High",
    tags: ["Hash Table", "String", "BFS"],
    description: "A transformation sequence from word <code>beginWord</code> to <code>endWord</code> using a dictionary. Each transformed word must exist in the word list. Return the number of words in the shortest transformation sequence, or 0 if none exists.",
    examples: [
      { input: 'beginWord="hit", endWord="cog", wordList=["hot","dot","dog","lot","log","cog"]', output: "5" },
    ],
    constraints: ["1 ≤ beginWord.length ≤ 10", "endWord is in wordList"],
    hint: "BFS level by level. At each step, try changing each character to every letter a-z.",
    boilerplate: {
      python: `from collections import deque

def ladder_length(beginWord, endWord, wordList):
    # Your solution here
    pass

print(ladder_length("hit","cog",["hot","dot","dog","lot","log","cog"]))  # Expected: 5`,
      java: `import java.util.*;
public class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        // Your solution here
        return 0;
    }
}`,
    },
    solution: {
      python: `from collections import deque

def ladder_length(beginWord, endWord, wordList):
    word_set = set(wordList)
    if endWord not in word_set: return 0
    queue = deque([(beginWord, 1)])
    while queue:
        word, length = queue.popleft()
        for i in range(len(word)):
            for c in 'abcdefghijklmnopqrstuvwxyz':
                new_word = word[:i] + c + word[i+1:]
                if new_word == endWord: return length + 1
                if new_word in word_set:
                    word_set.remove(new_word)
                    queue.append((new_word, length + 1))
    return 0`,
      java: `import java.util.*;
public class Solution {
    public int ladderLength(String begin, String end, List<String> wordList) {
        Set<String> set = new HashSet<>(wordList);
        if (!set.contains(end)) return 0;
        Queue<String> q = new LinkedList<>();
        q.add(begin); int steps=1;
        while (!q.isEmpty()) {
            int size=q.size();
            while(size-->0){
                String w=q.poll();
                char[] arr=w.toCharArray();
                for(int i=0;i<arr.length;i++){char orig=arr[i];
                    for(char c='a';c<='z';c++){arr[i]=c;String nw=new String(arr);
                        if(nw.equals(end))return steps+1;
                        if(set.remove(nw))q.add(nw);}
                    arr[i]=orig;}
            }
            steps++;
        }
        return 0;
    }
}`,
    },
    explanation: {
      approach: "BFS (Shortest Path)",
      complexity: { time: "O(n × L × 26)", space: "O(n)" },
      steps: [
        "Model as a graph: each word is a node, edges connect words differing by one letter.",
        "BFS guarantees shortest path — level = transformation steps.",
        "For each word, generate all 26-letter variations at each position.",
        "If variation is in word set, add to queue and remove from set (avoid revisiting).",
        "Early termination: if variation equals endWord, return current length + 1."
      ],
      keyInsight: "BFS on an implicit graph. The key optimization: generate neighbors by trying all 26 letters per position instead of comparing with every word in the dictionary."
    }
  },
  {
    id: 24, slug: "serialize-deserialize-tree", title: "Serialize and Deserialize Binary Tree", difficulty: "Hard",
    category: "Tree", acceptance: "55%", frequency: "High",
    tags: ["String", "Tree", "DFS", "BFS", "Design"],
    description: "Design an algorithm to serialize and deserialize a binary tree. There is no restriction on how your serialization/deserialization algorithm should work.",
    examples: [
      { input: "root = [1,2,3,null,null,4,5]", output: "[1,2,3,null,null,4,5]" },
    ],
    constraints: ["0 ≤ number of nodes ≤ 10⁴"],
    hint: "Use preorder DFS. Represent null as '#'. Split on comma for deserialization.",
    boilerplate: {
      python: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val=val; self.left=left; self.right=right

class Codec:
    def serialize(self, root):
        # Your solution here
        pass

    def deserialize(self, data):
        # Your solution here
        pass`,
      java: `import java.util.*;
public class Codec {
    public String serialize(TreeNode root) {
        // Your solution here
        return "";
    }
    public TreeNode deserialize(String data) {
        // Your solution here
        return null;
    }
    static class TreeNode{int val;TreeNode left,right;TreeNode(int v){val=v;}}
}`,
    },
    solution: {
      python: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val=val; self.left=left; self.right=right

class Codec:
    def serialize(self, root):
        def dfs(node):
            if not node: return ['#']
            return [str(node.val)] + dfs(node.left) + dfs(node.right)
        return ','.join(dfs(root))

    def deserialize(self, data):
        vals = iter(data.split(','))
        def dfs():
            val = next(vals)
            if val == '#': return None
            node = TreeNode(int(val))
            node.left = dfs()
            node.right = dfs()
            return node
        return dfs()`,
      java: `import java.util.*;
public class Codec {
    public String serialize(TreeNode root) {
        if(root==null) return "#";
        return root.val+","+serialize(root.left)+","+serialize(root.right);
    }
    Queue<String> q;
    public TreeNode deserialize(String data) {
        q=new LinkedList<>(Arrays.asList(data.split(",")));
        return dfs();
    }
    TreeNode dfs(){
        String v=q.poll();
        if(v.equals("#")) return null;
        TreeNode n=new TreeNode(Integer.parseInt(v));
        n.left=dfs(); n.right=dfs(); return n;
    }
    static class TreeNode{int val;TreeNode left,right;TreeNode(int v){val=v;}}
}`,
    },
    explanation: {
      approach: "Preorder DFS with Null Markers",
      complexity: { time: "O(n)", space: "O(n)" },
      steps: [
        "Serialize: preorder traversal (root, left, right). Nulls become '#'.",
        "Join values with commas to produce a flat string.",
        "Deserialize: split on comma, use an iterator over tokens.",
        "Recursively build the tree: if token is '#', return null; else create node and recurse left then right.",
        "Preorder uniquely determines the tree structure when nulls are explicit."
      ],
      keyInsight: "Preorder with explicit null markers is self-describing — no ambiguity. The iterator naturally consumes tokens in the same order they were produced, making deserialization mirror serialization."
    }
  },
  {
    id: 25, slug: "sliding-window-maximum", title: "Sliding Window Maximum", difficulty: "Hard",
    category: "Sliding Window", acceptance: "46%", frequency: "High",
    tags: ["Array", "Queue", "Sliding Window", "Monotonic Queue"],
    description: "You are given an array <code>nums</code> and an integer <code>k</code>. There is a sliding window of size <code>k</code> moving from left to right. Return the maximum value in each window.",
    examples: [
      { input: "nums = [1,3,-1,-3,5,3,6,7], k = 3", output: "[3,3,5,5,6,7]" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "1 ≤ k ≤ nums.length"],
    hint: "Use a monotonic decreasing deque. The front always holds the index of the current maximum.",
    boilerplate: {
      python: `from collections import deque

def max_sliding_window(nums, k):
    # Your solution here
    pass

print(max_sliding_window([1,3,-1,-3,5,3,6,7], 3))  # Expected: [3,3,5,5,6,7]`,
      java: `import java.util.*;
public class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        // Your solution here
        return new int[]{};
    }
    public static void main(String[] args){
        System.out.println(Arrays.toString(new Solution().maxSlidingWindow(new int[]{1,3,-1,-3,5,3,6,7},3)));
    }
}`,
    },
    solution: {
      python: `from collections import deque

def max_sliding_window(nums, k):
    dq = deque()
    result = []
    for i, num in enumerate(nums):
        while dq and nums[dq[-1]] < num:
            dq.pop()
        dq.append(i)
        if dq[0] < i - k + 1:
            dq.popleft()
        if i >= k - 1:
            result.append(nums[dq[0]])
    return result`,
      java: `import java.util.*;
public class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        int n=nums.length;
        int[] res=new int[n-k+1];
        Deque<Integer> dq=new ArrayDeque<>();
        for(int i=0;i<n;i++){
            while(!dq.isEmpty()&&nums[dq.peekLast()]<nums[i]) dq.pollLast();
            dq.addLast(i);
            if(dq.peekFirst()<i-k+1) dq.pollFirst();
            if(i>=k-1) res[i-k+1]=nums[dq.peekFirst()];
        }
        return res;
    }
}`,
    },
    explanation: {
      approach: "Monotonic Decreasing Deque",
      complexity: { time: "O(n)", space: "O(k)" },
      steps: [
        "Maintain a deque storing indices in decreasing order of their values.",
        "Before adding index i, pop from back any indices with smaller values — they can never be the max.",
        "Pop from front if the index is outside the current window [i-k+1, i].",
        "The front of the deque always holds the index of the current window's maximum.",
        "Each element is pushed and popped at most once — O(n) total."
      ],
      keyInsight: "The monotonic deque discards elements that can never be useful — smaller elements behind a larger one will never become the window maximum as long as the larger element is in the window."
    }
  },
  {
    id: 26, slug: "merge-k-sorted-lists", title: "Merge K Sorted Lists", difficulty: "Hard",
    category: "Linked List", acceptance: "51%", frequency: "Very High",
    tags: ["Linked List", "Divide and Conquer", "Heap", "Merge Sort"],
    description: "You are given an array of <code>k</code> linked lists, each sorted in ascending order. Merge all the linked lists into one sorted list and return it.",
    examples: [
      { input: "lists = [[1,4,5],[1,3,4],[2,6]]", output: "[1,1,2,3,4,4,5,6]" },
    ],
    constraints: ["0 ≤ k ≤ 10⁴", "Lists are sorted in ascending order"],
    hint: "Use a min-heap of size k. Always extract the minimum node and push its next.",
    boilerplate: {
      python: `import heapq

class ListNode:
    def __init__(self, val=0, next=None): self.val=val; self.next=next
    def __lt__(self, other): return self.val < other.val

def merge_k_lists(lists):
    # Your solution here
    pass`,
      java: `import java.util.*;
public class Solution {
    static class ListNode{int val;ListNode next;ListNode(int v){val=v;}}
    public ListNode mergeKLists(ListNode[] lists){
        // Your solution here
        return null;
    }
}`,
    },
    solution: {
      python: `import heapq

class ListNode:
    def __init__(self, val=0, next=None): self.val=val; self.next=next
    def __lt__(self, other): return self.val < other.val

def merge_k_lists(lists):
    heap = []
    for node in lists:
        if node: heapq.heappush(heap, node)
    dummy = curr = ListNode(0)
    while heap:
        node = heapq.heappop(heap)
        curr.next = node; curr = curr.next
        if node.next: heapq.heappush(heap, node.next)
    return dummy.next`,
      java: `import java.util.*;
public class Solution {
    static class ListNode{int val;ListNode next;ListNode(int v){val=v;}}
    public ListNode mergeKLists(ListNode[] lists){
        PriorityQueue<ListNode> pq=new PriorityQueue<>(Comparator.comparingInt(n->n.val));
        for(ListNode l:lists) if(l!=null) pq.add(l);
        ListNode dummy=new ListNode(0),cur=dummy;
        while(!pq.isEmpty()){
            cur.next=pq.poll(); cur=cur.next;
            if(cur.next!=null) pq.add(cur.next);
        }
        return dummy.next;
    }
}`,
    },
    explanation: {
      approach: "Min-Heap (Priority Queue)",
      complexity: { time: "O(n log k)", space: "O(k)" },
      steps: [
        "Initialize a min-heap with the head node of each non-empty list.",
        "Extract the minimum node — it's the globally smallest unprocessed element.",
        "Append it to the result list.",
        "If the extracted node has a next, push it into the heap.",
        "Repeat until heap is empty. Heap size never exceeds k."
      ],
      keyInsight: "We only need the current minimum from each list, not all elements upfront. The heap efficiently finds the global minimum across k lists in O(log k) per extraction."
    }
  },
  {
    id: 27, slug: "longest-valid-parentheses", title: "Longest Valid Parentheses", difficulty: "Hard",
    category: "Stack", acceptance: "33%", frequency: "High",
    tags: ["String", "DP", "Stack"],
    description: "Given a string containing just the characters <code>'('</code> and <code>')'</code>, return the length of the longest valid parentheses substring.",
    examples: [
      { input: 's = "(()"', output: "2" },
      { input: 's = ")()())"', output: "4" },
    ],
    constraints: ["0 ≤ s.length ≤ 3×10⁴"],
    hint: "Stack approach: push index of '(' and pop on ')'. Answer = max gap between unmatched indices.",
    boilerplate: {
      python: `def longest_valid_parentheses(s):
    # Your solution here
    pass

print(longest_valid_parentheses("(()"))    # Expected: 2
print(longest_valid_parentheses(")()())"))  # Expected: 4`,
      java: `import java.util.*;
public class Solution {
    public int longestValidParentheses(String s) {
        // Your solution here
        return 0;
    }
    public static void main(String[] args){
        System.out.println(new Solution().longestValidParentheses(")()())"));
    }
}`,
    },
    solution: {
      python: `def longest_valid_parentheses(s):
    stack = [-1]
    max_len = 0
    for i, c in enumerate(s):
        if c == '(':
            stack.append(i)
        else:
            stack.pop()
            if not stack:
                stack.append(i)
            else:
                max_len = max(max_len, i - stack[-1])
    return max_len`,
      java: `import java.util.*;
public class Solution {
    public int longestValidParentheses(String s) {
        Deque<Integer> stack=new ArrayDeque<>();
        stack.push(-1); int max=0;
        for(int i=0;i<s.length();i++){
            if(s.charAt(i)=='(') stack.push(i);
            else{
                stack.pop();
                if(stack.isEmpty()) stack.push(i);
                else max=Math.max(max,i-stack.peek());
            }
        }
        return max;
    }
}`,
    },
    explanation: {
      approach: "Stack with Sentinel",
      complexity: { time: "O(n)", space: "O(n)" },
      steps: [
        "Initialize stack with -1 as a base sentinel.",
        "For '(', push its index.",
        "For ')', pop the stack. If stack becomes empty, push current index as new sentinel.",
        "If stack is not empty, current valid length = i - stack.top.",
        "The sentinel handles the edge case where ')' has no matching '('."
      ],
      keyInsight: "The stack stores indices of unmatched brackets. The gap between current index and the top of stack (unmatched position) gives the length of the valid substring ending here."
    }
  },
  {
    id: 28, slug: "regular-expression-matching", title: "Regular Expression Matching", difficulty: "Hard",
    category: "Dynamic Programming", acceptance: "28%", frequency: "High",
    tags: ["String", "DP", "Recursion"],
    description: "Given an input string <code>s</code> and a pattern <code>p</code>, implement regular expression matching with support for <code>'.'</code> and <code>'*'</code>.\n\n<code>'.'</code> matches any single character. <code>'*'</code> matches zero or more of the preceding element.",
    examples: [
      { input: 's="aa", p="a*"', output: "true" },
      { input: 's="ab", p=".*"', output: "true" },
    ],
    constraints: ["1 ≤ s.length ≤ 20", "1 ≤ p.length ≤ 30"],
    hint: "2D DP. dp[i][j] = does s[:i] match p[:j]. Handle '*' by checking zero or one+ occurrences.",
    boilerplate: {
      python: `def is_match(s, p):
    # Your solution here
    pass

print(is_match("aa","a*"))   # Expected: True
print(is_match("ab",".*"))   # Expected: True`,
      java: `public class Solution {
    public boolean isMatch(String s, String p) {
        // Your solution here
        return false;
    }
    public static void main(String[] args){
        System.out.println(new Solution().isMatch("aa","a*"));
    }
}`,
    },
    solution: {
      python: `def is_match(s, p):
    m, n = len(s), len(p)
    dp = [[False]*(n+1) for _ in range(m+1)]
    dp[0][0] = True
    for j in range(2, n+1):
        if p[j-1] == '*': dp[0][j] = dp[0][j-2]
    for i in range(1, m+1):
        for j in range(1, n+1):
            if p[j-1] == '*':
                dp[i][j] = dp[i][j-2]
                if p[j-2] == '.' or p[j-2] == s[i-1]:
                    dp[i][j] = dp[i][j] or dp[i-1][j]
            elif p[j-1] == '.' or p[j-1] == s[i-1]:
                dp[i][j] = dp[i-1][j-1]
    return dp[m][n]`,
      java: `public class Solution {
    public boolean isMatch(String s, String p) {
        int m=s.length(),n=p.length();
        boolean[][] dp=new boolean[m+1][n+1];
        dp[0][0]=true;
        for(int j=2;j<=n;j++) if(p.charAt(j-1)=='*') dp[0][j]=dp[0][j-2];
        for(int i=1;i<=m;i++) for(int j=1;j<=n;j++){
            if(p.charAt(j-1)=='*'){
                dp[i][j]=dp[i][j-2];
                if(p.charAt(j-2)=='.'||p.charAt(j-2)==s.charAt(i-1)) dp[i][j]|=dp[i-1][j];
            } else if(p.charAt(j-1)=='.'||p.charAt(j-1)==s.charAt(i-1)) dp[i][j]=dp[i-1][j-1];
        }
        return dp[m][n];
    }
}`,
    },
    explanation: {
      approach: "2D Dynamic Programming",
      complexity: { time: "O(m×n)", space: "O(m×n)" },
      steps: [
        "dp[i][j] = true if s[0..i-1] matches p[0..j-1].",
        "Base: dp[0][0] = true. Pattern 'x*' can match empty string: dp[0][j] = dp[0][j-2].",
        "If p[j-1] is '*': either use zero occurrences (dp[i][j-2]) or one+ if char matches (dp[i-1][j]).",
        "If p[j-1] is '.' or matches s[i-1]: dp[i][j] = dp[i-1][j-1].",
        "The '*' case is the hardest — it can consume zero or more of the preceding character."
      ],
      keyInsight: "The '*' dual case is key: 'zero occurrences' means skip two pattern chars (dp[i][j-2]); 'one or more' means the pattern char repeats — consume one string char but keep the pattern (dp[i-1][j])."
    }
  },
  {
    id: 29, slug: "edit-distance", title: "Edit Distance", difficulty: "Hard",
    category: "Dynamic Programming", acceptance: "55%", frequency: "High",
    tags: ["String", "DP"],
    description: "Given two strings <code>word1</code> and <code>word2</code>, return the minimum number of operations required to convert <code>word1</code> to <code>word2</code>.\n\nAllowed operations: Insert, Delete, Replace.",
    examples: [
      { input: 'word1 = "horse", word2 = "ros"', output: "3" },
      { input: 'word1 = "intention", word2 = "execution"', output: "5" },
    ],
    constraints: ["0 ≤ word1.length, word2.length ≤ 500"],
    hint: "2D DP. dp[i][j] = edit distance between word1[:i] and word2[:j]. If chars match, dp[i][j]=dp[i-1][j-1].",
    boilerplate: {
      python: `def min_distance(word1, word2):
    # Your solution here
    pass

print(min_distance("horse","ros"))       # Expected: 3
print(min_distance("intention","execution"))  # Expected: 5`,
      java: `public class Solution {
    public int minDistance(String word1, String word2) {
        // Your solution here
        return 0;
    }
    public static void main(String[] args){
        System.out.println(new Solution().minDistance("horse","ros"));
    }
}`,
    },
    solution: {
      python: `def min_distance(word1, word2):
    m, n = len(word1), len(word2)
    dp = list(range(n+1))
    for i in range(1, m+1):
        prev = dp[0]
        dp[0] = i
        for j in range(1, n+1):
            temp = dp[j]
            if word1[i-1] == word2[j-1]:
                dp[j] = prev
            else:
                dp[j] = 1 + min(prev, dp[j], dp[j-1])
            prev = temp
    return dp[n]`,
      java: `public class Solution {
    public int minDistance(String w1, String w2) {
        int m=w1.length(),n=w2.length();
        int[] dp=new int[n+1];
        for(int j=0;j<=n;j++) dp[j]=j;
        for(int i=1;i<=m;i++){
            int prev=dp[0]; dp[0]=i;
            for(int j=1;j<=n;j++){
                int tmp=dp[j];
                dp[j]=w1.charAt(i-1)==w2.charAt(j-1)?prev:1+Math.min(prev,Math.min(dp[j],dp[j-1]));
                prev=tmp;
            }
        }
        return dp[n];
    }
}`,
    },
    explanation: {
      approach: "Bottom-Up DP (Space Optimized)",
      complexity: { time: "O(m×n)", space: "O(n)" },
      steps: [
        "dp[i][j] = min edits to convert word1[0..i-1] to word2[0..j-1].",
        "Base: dp[i][0] = i (delete all), dp[0][j] = j (insert all).",
        "If chars match: dp[i][j] = dp[i-1][j-1] — no operation needed.",
        "Else: dp[i][j] = 1 + min(dp[i-1][j-1] replace, dp[i-1][j] delete, dp[i][j-1] insert).",
        "Space-optimize to 1D array by tracking 'prev' diagonal value."
      ],
      keyInsight: "Each cell uses only the cell above, to the left, and diagonally above-left — making 1D space optimization straightforward by tracking the previous diagonal value."
    }
  },
  {
    id: 30, slug: "find-median-from-data-stream", title: "Find Median from Data Stream", difficulty: "Hard",
    category: "Design", acceptance: "52%", frequency: "High",
    tags: ["Two Heaps", "Sorting", "Design", "Data Stream"],
    description: "Implement the <code>MedianFinder</code> class:\n\n• <code>addNum(int num)</code> — adds the integer to the data structure\n• <code>findMedian()</code> — returns the median of all elements so far\n\nMedian is the middle value in an ordered list. If even count, median = average of two middle values.",
    examples: [
      { input: 'addNum(1), addNum(2), findMedian()→1.5, addNum(3), findMedian()→2.0', output: "[1.5, 2.0]" },
    ],
    constraints: ["-10⁵ ≤ num ≤ 10⁵", "At most 5×10⁴ calls"],
    hint: "Two heaps: max-heap for lower half, min-heap for upper half. Keep sizes balanced.",
    boilerplate: {
      python: `import heapq

class MedianFinder:
    def __init__(self):
        # Initialize your data structures here
        pass

    def addNum(self, num: int) -> None:
        # Add number to data structure
        pass

    def findMedian(self) -> float:
        # Return the median
        pass

mf = MedianFinder()
mf.addNum(1); mf.addNum(2)
print(mf.findMedian())  # Expected: 1.5
mf.addNum(3)
print(mf.findMedian())  # Expected: 2.0`,
      java: `import java.util.*;
public class MedianFinder {
    public void addNum(int num){
        // Your solution here
    }
    public double findMedian(){
        // Your solution here
        return 0.0;
    }
}`,
    },
    solution: {
      python: `import heapq

class MedianFinder:
    def __init__(self):
        self.lo = []  # max-heap (negated)
        self.hi = []  # min-heap

    def addNum(self, num):
        heapq.heappush(self.lo, -num)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
        if len(self.lo) < len(self.hi):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))

    def findMedian(self):
        if len(self.lo) > len(self.hi):
            return float(-self.lo[0])
        return (-self.lo[0] + self.hi[0]) / 2.0`,
      java: `import java.util.*;
public class MedianFinder {
    PriorityQueue<Integer> lo=new PriorityQueue<>(Collections.reverseOrder());
    PriorityQueue<Integer> hi=new PriorityQueue<>();
    public void addNum(int num){
        lo.add(num); hi.add(lo.poll());
        if(lo.size()<hi.size()) lo.add(hi.poll());
    }
    public double findMedian(){
        return lo.size()>hi.size()?lo.peek():(lo.peek()+hi.peek())/2.0;
    }
}`,
    },
    explanation: {
      approach: "Two Heaps",
      complexity: { time: "O(log n) per add, O(1) findMedian", space: "O(n)" },
      steps: [
        "Maintain two heaps: lo (max-heap for lower half) and hi (min-heap for upper half).",
        "Always push to lo first, then balance by moving lo's max to hi.",
        "If lo has fewer elements than hi, pull one back — lo always has ≥ hi elements.",
        "Invariant: lo.size() == hi.size() (even) or lo.size() == hi.size()+1 (odd).",
        "Median: if odd → lo.top; if even → (lo.top + hi.top) / 2."
      ],
      keyInsight: "Two heaps act as a balanced partition. The tops of both heaps give the median halves directly — no sorting needed. Balance maintenance ensures the median is always at the heap tops."
    }
  },
];

const DIFF_STYLE = {
  Easy:   { color: "#4ade80", bg: "rgba(74,222,128,0.1)",   border: "rgba(74,222,128,0.25)" },
  Medium: { color: "#fbbf24", bg: "rgba(251,191,36,0.1)",   border: "rgba(251,191,36,0.25)" },
  Hard:   { color: "#f87171", bg: "rgba(248,113,113,0.1)",  border: "rgba(248,113,113,0.25)" },
};

const CATEGORY_ICONS = {
  Array: "▤", String: "Aa", "Sliding Window": "⊡", Stack: "⊟",
  "Dynamic Programming": "◈", Math: "∑", Graph: "◉", Tree: "⊛",
  "Linked List": "⊕", Heap: "△", Design: "◇", "Hash Table": "#",
  "Binary Search": "⊘", "Bit Manipulation": "&", "Two Pointers": "⇄",
};

export default function CodingPortal() {
  const navigate = useNavigate();
  const [search, setSearch]         = useState("");
  const [diffFilter, setDiffFilter] = useState("All");
  const [catFilter, setCatFilter]   = useState("All");

  const categories = ["All", ...new Set(PROBLEMS.map(p => p.category))];

  const filtered = PROBLEMS.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase()) ||
                        p.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    const matchDiff = diffFilter === "All" || p.difficulty === diffFilter;
    const matchCat  = catFilter  === "All" || p.category  === catFilter;
    return matchSearch && matchDiff && matchCat;
  });

  const countByDiff = (d) => PROBLEMS.filter(p => p.difficulty === d).length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080a0f; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
        .prob-row:hover { background: rgba(255,255,255,0.04) !important; }
      `}</style>

      <div style={{ minHeight: "100vh", background: "#080a0f", color: "#e2e8f0", fontFamily: "'DM Sans', sans-serif" }}>
        <div style={{ height: 60, borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(8,10,15,0.95)", backdropFilter: "blur(16px)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px", position: "sticky", top: 0, zIndex: 50 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>⌨</div>
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, fontWeight: 700, color: "#e2e8f0", letterSpacing: "0.1em" }}>CODING PORTAL</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => navigate("/dashboard")}
              style={{ padding: "6px 16px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "transparent", color: "#64748b", fontFamily: "'Space Mono', monospace", fontSize: 10, cursor: "pointer", letterSpacing: "0.06em" }}>
              ← DASHBOARD
            </button>
          </div>
        </div>

        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 80px" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 40 }}>
            <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#6366f1", letterSpacing: "0.12em", marginBottom: 8 }}>CODING PRACTICE</p>
            <h1 style={{ fontSize: 32, fontWeight: 700, color: "#fff", marginBottom: 8 }}>Interview Problem Set</h1>
            <p style={{ color: "#475569", fontSize: 15, marginBottom: 28 }}>
              30 most frequently asked coding problems. Master them to ace any technical interview.
            </p>
            <div style={{ display: "flex", gap: 12 }}>
              {[
                { label: "Easy",   count: countByDiff("Easy"),   ...DIFF_STYLE.Easy },
                { label: "Medium", count: countByDiff("Medium"), ...DIFF_STYLE.Medium },
                { label: "Hard",   count: countByDiff("Hard"),   ...DIFF_STYLE.Hard },
                { label: "Total",  count: PROBLEMS.length, color: "#94a3b8", bg: "rgba(148,163,184,0.08)", border: "rgba(148,163,184,0.2)" },
              ].map(({ label, count, color, bg, border }) => (
                <div key={label} style={{ padding: "10px 20px", borderRadius: 10, background: bg, border: `1px solid ${border}` }}>
                  <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#475569", letterSpacing: "0.1em", marginBottom: 4 }}>{label.toUpperCase()}</p>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 22, fontWeight: 700, color, lineHeight: 1 }}>{count}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
            <input
              placeholder="Search problems or tags…"
              value={search} onChange={e => setSearch(e.target.value)}
              style={{ padding: "9px 16px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)", color: "#e2e8f0", fontFamily: "'DM Sans', sans-serif", fontSize: 13, outline: "none", width: 240 }}
            />
            <div style={{ display: "flex", gap: 4 }}>
              {["All", "Easy", "Medium", "Hard"].map(d => {
                const s = d === "All" ? { color: "#94a3b8", border: "rgba(148,163,184,0.3)" } : DIFF_STYLE[d];
                const active = diffFilter === d;
                return (
                  <button key={d} onClick={() => setDiffFilter(d)} style={{
                    padding: "7px 14px", borderRadius: 8, border: `1px solid ${active ? s.border : "rgba(255,255,255,0.09)"}`,
                    background: active ? s.bg : "transparent", color: active ? s.color : "#475569",
                    fontFamily: "'Space Mono', monospace", fontSize: 10, cursor: "pointer", letterSpacing: "0.05em",
                  }}>{d.toUpperCase()}</button>
                );
              })}
            </div>
            <select value={catFilter} onChange={e => setCatFilter(e.target.value)}
              style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "#0d1117", color: "#94a3b8", fontFamily: "'Space Mono', monospace", fontSize: 10, cursor: "pointer", outline: "none" }}>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#334155", marginLeft: "auto" }}>
              {filtered.length} PROBLEMS
            </span>
          </div>

          <div style={{ borderRadius: 16, border: "1px solid rgba(255,255,255,0.08)", overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "48px 1fr 120px 100px 80px 80px", gap: 0, padding: "10px 20px", background: "rgba(255,255,255,0.03)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
              {["#", "PROBLEM", "CATEGORY", "DIFFICULTY", "ACCEPT.", "FREQ."].map(h => (
                <span key={h} style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#334155", letterSpacing: "0.1em" }}>{h}</span>
              ))}
            </div>

            {filtered.map((problem, idx) => {
              const ds = DIFF_STYLE[problem.difficulty];
              return (
                <motion.div
                  key={problem.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.02 }}
                  className="prob-row"
                  onClick={() => navigate(`/coding/${problem.slug}`, { state: { problem } })}
                  style={{
                    display: "grid", gridTemplateColumns: "48px 1fr 120px 100px 80px 80px",
                    gap: 0, padding: "14px 20px", cursor: "pointer",
                    borderBottom: "1px solid rgba(255,255,255,0.05)",
                    background: "transparent", transition: "background 0.15s",
                  }}
                >
                  <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#334155" }}>
                    {String(problem.id).padStart(2, "0")}
                  </span>
                  <div>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 600, color: "#e2e8f0", margin: "0 0 4px" }}>
                      {problem.title}
                    </p>
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                      {problem.tags.map(t => (
                        <span key={t} style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, padding: "2px 6px", borderRadius: 4, background: "rgba(255,255,255,0.05)", color: "#475569" }}>{t}</span>
                      ))}
                    </div>
                  </div>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#64748b", display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ fontSize: 14 }}>{CATEGORY_ICONS[problem.category] || "◆"}</span>
                    {problem.category}
                  </span>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, padding: "3px 10px", borderRadius: 20, background: ds.bg, color: ds.color, border: `1px solid ${ds.border}` }}>
                      {problem.difficulty}
                    </span>
                  </div>
                  <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "#475569", display: "flex", alignItems: "center" }}>
                    {problem.acceptance}
                  </span>
                  <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: problem.frequency === "Very High" ? "#4ade80" : "#94a3b8", display: "flex", alignItems: "center" }}>
                    {problem.frequency === "Very High" ? "🔥" : ""} {problem.frequency}
                  </span>
                </motion.div>
              );
            })}

            {filtered.length === 0 && (
              <div style={{ padding: "48px 20px", textAlign: "center", color: "#334155", fontFamily: "'Space Mono', monospace", fontSize: 12 }}>
                No problems match your filters.
              </div>
            )}
          </div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            style={{ marginTop: 40, padding: "24px 28px", borderRadius: 14, background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.18)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
            <div>
              <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#6366f1", letterSpacing: "0.1em", marginBottom: 4 }}>PRO TIP</p>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "#94a3b8" }}>
                Start with Easy problems to build confidence, then tackle Medium systematically. Hard problems test depth — attempt them after mastering patterns.
              </p>
            </div>
            <button onClick={() => navigate(`/coding/${PROBLEMS[0].slug}`, { state: { problem: PROBLEMS[0] } })}
              style={{ padding: "10px 24px", borderRadius: 10, border: "none", cursor: "pointer", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontFamily: "'Space Mono', monospace", fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", whiteSpace: "nowrap" }}>
              START CODING →
            </button>
          </motion.div>
        </div>
      </div>
    </>
  );
}
