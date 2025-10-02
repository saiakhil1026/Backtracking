
import { type Algorithm } from './types';

export type AlgorithmId = 'n-queens' | 'sudoku' | 'maze' | 'knapsack';

export const ALGORITHMS: Algorithm[] = [
  {
    id: 'n-queens',
    title: 'N-Queens Problem',
    description: 'Place N queens on an N×N chessboard so that no two queens attack each other.',
    complexity: 'O(N!)',
    difficulty: 'Medium',
    spaceComplexity: 'O(N)',
    about: 'The N-Queens problem is a classic example of backtracking. We place queens one by one in different columns, starting from the leftmost column. When we place a queen in a column, we check for clashes with already placed queens. If we find a row for which there is no clash, we mark this row and column as part of the solution. If we do not find such a row, we backtrack and return false.'
  },
  {
    id: 'sudoku',
    title: 'Sudoku Solver',
    description: 'Solve a 9×9 Sudoku puzzle using backtracking.',
    complexity: 'O(9^(n*n))',
    difficulty: 'Fixed',
    spaceComplexity: 'O(n*n)',
    about: 'Sudoku solving via backtracking involves trying to place digits from 1 to 9 in each empty cell. For each empty cell, we try all numbers. If a number leads to a solution, we keep it. If it doesn\'t, or if it violates Sudoku rules (no repetition in row, column, or 3x3 subgrid), we backtrack and try the next number.'
  },
  {
    id: 'maze',
    title: 'Maze Pathfinding',
    description: 'Find a path from start to end in a maze using backtracking.',
    complexity: 'O(4^(n*m))',
    difficulty: 'Easy',
    spaceComplexity: 'O(n*m)',
    about: 'Maze solving with backtracking explores all possible paths from the starting position. At each step, we try moving in all four directions (up, down, left, right). If a path leads to the destination, we\'ve found a solution. If a path leads to a dead end, we backtrack to the previous position and try a different direction.'
  },
  {
    id: 'knapsack',
    title: '0/1 Knapsack',
    description: 'Find the optimal combination of items to maximize value within weight constraint.',
    complexity: 'O(2^n)',
    difficulty: 'Medium',
    spaceComplexity: 'O(n)',
    about: 'The 0/1 Knapsack problem using backtracking explores all possible combinations of items. For each item, we have two choices: include it or exclude it. We recursively explore both options, keeping track of current weight and value. If adding an item exceeds the weight capacity, we backtrack. The goal is to find the combination that maximizes value while staying within the weight limit.'
  }
];
