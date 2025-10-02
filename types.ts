
import { type AlgorithmId } from './constants';

export interface Algorithm {
  id: AlgorithmId;
  title: string;
  description: string;
  complexity: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Fixed';
  spaceComplexity?: string;
  about: string;
}

// N-Queens Types
export type NQueensBoard = (number | null)[][];
export interface NQueensStep {
  board: NQueensBoard;
  message: string;
  status: 'Exploring' | 'Solution Found' | 'Backtracking';
  row: number;
  col: number;
  queensPlaced: [number, number][];
  conflicts?: [number, number][];
}

// Maze Pathfinding Types
export type MazeGrid = number[][]; // 0: path, 1: wall, 2: start, 3: end, 4: visited, 5: solution path
export interface MazeStep {
  grid: MazeGrid;
  message: string;
  status: 'Exploring' | 'Solution Found' | 'Stuck';
  currentPosition: [number, number];
  path: [number, number][];
}

// 0/1 Knapsack Types
export interface KnapsackItem {
  id: number;
  weight: number;
  value: number;
}
export type KnapsackDecision = 'Considering' | 'Included' | 'Excluded' | 'Violated';

export interface KnapsackStep {
    message: string;
    decision: string;
    currentItemIndex: number;
    currentWeight: number;
    currentValue: number;
    currentSelection: KnapsackItem[];
    bestValue: number;
    bestSelection: KnapsackItem[];
    itemStates: { [key: number]: KnapsackDecision };
}

// Sudoku Types
export type SudokuBoard = number[][];
export interface SudokuStep {
    board: SudokuBoard;
    message: string;
    status: 'Exploring' | 'Solution Found' | 'Backtracking' | 'Invalid';
    row: number;
    col: number;
    num: number;
    isFixed: boolean[][];
}
