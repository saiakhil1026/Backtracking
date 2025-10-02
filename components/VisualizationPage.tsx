
import React, { Suspense, lazy } from 'react';
import { type Algorithm } from '../types';

const NQueensVisualizer = lazy(() => import('./visualizers/NQueensVisualizer'));
const SudokuVisualizer = lazy(() => import('./visualizers/SudokuVisualizer'));
const MazeVisualizer = lazy(() => import('./visualizers/MazeVisualizer'));
const KnapsackVisualizer = lazy(() => import('./visualizers/KnapsackVisualizer'));


const difficultyColors = {
  Easy: 'bg-green-100 text-green-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  Hard: 'bg-red-100 text-red-800',
  Fixed: 'bg-blue-100 text-blue-800',
};

interface VisualizationPageProps {
  algorithm: Algorithm;
  onBack: () => void;
}

const LoadingSpinner: React.FC = () => (
    <div className="flex items-center justify-center h-full w-full">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
);


const VisualizationPage: React.FC<VisualizationPageProps> = ({ algorithm, onBack }) => {
  const renderVisualizer = () => {
    switch (algorithm.id) {
      case 'n-queens':
        return <NQueensVisualizer />;
      case 'sudoku':
        return <SudokuVisualizer />;
      case 'maze':
        return <MazeVisualizer />;
      case 'knapsack':
        return <KnapsackVisualizer algorithm={algorithm} />;
      default:
        return <div>Algorithm not found</div>;
    }
  };

  return (
    <div className="min-h-screen bg-neutral-100 animate-fade-in">
      <header className="bg-white border-b border-neutral-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button onClick={onBack} className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">Back</span>
            </button>
            <div className="flex flex-col items-center text-center">
              <h1 className="text-xl font-bold text-neutral-900">{algorithm.title}</h1>
              <p className="text-sm text-neutral-500 mt-1">{algorithm.description}</p>
            </div>
            <div className="flex items-center gap-2">
                <span className="text-xs font-mono bg-neutral-200 text-neutral-700 px-2 py-1 rounded">
                    {algorithm.complexity}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${difficultyColors[algorithm.difficulty]}`}>
                    {algorithm.difficulty}
                </span>
            </div>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <Suspense fallback={<div className="w-full h-[70vh] flex items-center justify-center"><LoadingSpinner/></div>}>
            {renderVisualizer()}
        </Suspense>
      </main>
    </div>
  );
};

export default VisualizationPage;
