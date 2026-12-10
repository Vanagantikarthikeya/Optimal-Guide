// Canonical public metadata. Client-provided problem names, topics, or statements
// are never used to build a coach request.
const problems = new Map([
  ['two-sum', { title: 'Two Sum', topic: 'Arrays', difficulty: 'Easy', statement: 'Given an array of integers nums and an integer target, return the indices of two numbers such that they add up to target. You may assume each input has exactly one solution, and you may not use the same element twice.' }],
  ['palindrome', { title: 'Valid Palindrome', topic: 'Recursion', difficulty: 'Easy', statement: 'Given a string s, return true if it is a palindrome after converting letters to lowercase and removing non-alphanumeric characters. Try to describe the base case before coding.' }],
  ['anagram', { title: 'Group Anagrams', topic: 'Hashing', difficulty: 'Medium', statement: 'Given an array of strings, group all anagrams together. The order of the answer does not matter.' }],
  ['islands', { title: 'Number of Islands', topic: 'Graphs', difficulty: 'Medium', statement: 'Given a grid of 1s and 0s, return the number of islands. An island is connected horizontally or vertically.' }],
  ['lru', { title: 'LRU Cache', topic: 'Linked List', difficulty: 'Hard', statement: 'Design a data structure that follows the constraints of a Least Recently Used cache.' }],
  ['binary', { title: 'Binary Search', topic: 'Searching', difficulty: 'Easy', statement: 'Given a sorted array and target, return its index or -1 if absent.' }]
]);
export function getPublicProblemContext(problemId) { return problems.get(problemId) || null; }
