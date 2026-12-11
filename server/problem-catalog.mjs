// Canonical public metadata. Client-provided problem names, topics, or statements
// are never used to build a coach request.
const problems = new Map([
  ['two-sum', { title: 'Two Sum', topic: 'Arrays', difficulty: 'Easy', statement: 'Given an array of integers nums and an integer target, return the indices of two numbers such that they add up to target. You may assume each input has exactly one solution, and you may not use the same element twice.' }],
  ['palindrome', { title: 'Valid Palindrome', topic: 'Recursion', difficulty: 'Easy', statement: 'Given a string s, return true if it is a palindrome after converting letters to lowercase and removing non-alphanumeric characters. Try to describe the base case before coding.' }],
  ['anagram', { title: 'Group Anagrams', topic: 'Hashing', difficulty: 'Medium', statement: 'Given an array of strings, group all anagrams together. The order of the answer does not matter.' }],
  ['islands', { title: 'Number of Islands', topic: 'Graphs', difficulty: 'Medium', statement: 'Given a grid of 1s and 0s, return the number of islands. An island is connected horizontally or vertically.' }],
  ['lru', { title: 'LRU Cache', topic: 'Linked List', difficulty: 'Hard', statement: 'Design a data structure that follows the constraints of a Least Recently Used cache.' }],
  ['binary', { title: 'Binary Search', topic: 'Searching', difficulty: 'Easy', statement: 'Given a sorted array and target, return its index or -1 if absent.' }],
  ['first-unique', { title: 'First Unique Ticket', topic: 'Hashing', difficulty: 'Easy', statement: 'Given an array of integer ticket IDs, return the first ID that occurs exactly once. Return -1 when every ID repeats.' }],
  ['digit-trail', { title: 'Digit Trail Sum', topic: 'Recursion', difficulty: 'Easy', statement: 'Given a non-negative integer n, return the sum of its decimal digits using recursion. Do not convert the number to a string.' }],
  ['bracket-score', { title: 'Bracket Score', topic: 'Stacks & Queues', difficulty: 'Medium', statement: 'Given a string containing only parentheses, brackets, and braces, return the maximum nesting depth when it is valid. Return -1 when a closing bracket does not match.' }],
  ['window-maximum', { title: 'Window Maximum', topic: 'Stacks & Queues', difficulty: 'Medium', statement: 'Given an integer array nums and window size k, return the maximum value for every contiguous window of length k.' }],
  ['tree-side-sum', { title: 'Tree Side Sum', topic: 'Trees', difficulty: 'Medium', statement: 'Given the root of a binary tree, return the sum of the first node encountered at each depth during a left-to-right level traversal.' }],
  ['climb-count', { title: 'Climb Count', topic: 'Dynamic Programming', difficulty: 'Medium', statement: 'A climber can move 1, 2, or 3 steps at a time. Given n steps, return the number of distinct ways to reach exactly step n modulo 1,000,000,007.' }],
  ['min-coins', { title: 'Minimum Tokens', topic: 'Dynamic Programming', difficulty: 'Medium', statement: 'Given distinct positive token values and a target amount, return the minimum number of tokens needed to make exactly that amount, or -1 when it is impossible.' }],
  ['course-order', { title: 'Workshop Order', topic: 'Graphs', difficulty: 'Hard', statement: 'Given n workshops and prerequisite pairs [before, after], return any valid order that completes all workshops. Return an empty array when a cycle makes this impossible.' }],
  ['meeting-fit', { title: 'Meeting Fit', topic: 'Greedy', difficulty: 'Medium', statement: 'Given meeting intervals [start, end], choose the maximum number of non-overlapping meetings. A meeting ending at time t is compatible with one starting at t.' }],
  ['rotated-find', { title: 'Rotated Search', topic: 'Searching', difficulty: 'Medium', statement: 'Given a strictly increasing array rotated at an unknown pivot and a target value, return the target index or -1.' }]
]);
export function getPublicProblemContext(problemId) { return problems.get(problemId) || null; }
