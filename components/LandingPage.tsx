
import React from 'react';
import { ALGORITHMS, type AlgorithmId } from '../constants';
import AppLogoIcon from './icons/AppLogoIcon';
import { BookIcon, ZapIcon, PlayCircleIcon, LightbulbIcon } from './icons/FeatureIcons';
import { NQueensIcon, SudokuIcon, MazeIcon, KnapsackIcon } from './icons/AlgorithmIcons';
import { type Algorithm } from '../types';

interface AlgorithmCardProps {
  algorithm: Algorithm;
  onSelect: () => void;
  icon: React.ReactNode;
}

const difficultyColors = {
  Easy: 'bg-green-100 text-green-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  Hard: 'bg-red-100 text-red-800',
  Fixed: 'bg-blue-100 text-blue-800',
};

const AlgorithmCard: React.FC<AlgorithmCardProps> = ({ algorithm, onSelect, icon }) => (
  <div className="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
    <div className="flex items-start justify-between">
      <div className="bg-primary-light text-primary-dark p-3 rounded-lg">
        {icon}
      </div>
    </div>
    <div className="mt-4 flex-grow">
      <h3 className="text-lg font-bold text-neutral-900">{algorithm.title}</h3>
      <p className="text-neutral-500 mt-1 text-sm">{algorithm.description}</p>
    </div>
    <div className="mt-6 flex items-center justify-between text-xs text-neutral-500">
        <div>
            Complexity: <span className="font-semibold text-neutral-700">{algorithm.complexity}</span>
        </div>
        <span className={`px-2 py-1 rounded-full font-medium ${difficultyColors[algorithm.difficulty]}`}>{algorithm.difficulty}</span>
    </div>
    <button onClick={onSelect} className="mt-6 w-full bg-primary hover:bg-primary-dark text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors">
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
      Start Visualization
    </button>
  </div>
);


const LandingPage: React.FC<{ onSelectAlgorithm: (id: AlgorithmId) => void }> = ({ onSelectAlgorithm }) => {
  const algorithmIcons: { [key in AlgorithmId]: React.ReactNode } = {
    'n-queens': <NQueensIcon className="w-6 h-6" />,
    'sudoku': <SudokuIcon className="w-6 h-6" />,
    'maze': <MazeIcon className="w-6 h-6" />,
    'knapsack': <KnapsackIcon className="w-6 h-6" />,
  };
    
  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <header className="text-center py-20 lg:py-32 bg-gradient-to-b from-primary-light/30 to-neutral-50">
        <div className="container mx-auto px-4">
          <div className="inline-block bg-white p-4 rounded-2xl shadow-sm mb-6">
            <AppLogoIcon className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl lg:text-6xl font-extrabold text-neutral-900 tracking-tight">Backtracking Algorithms</h1>
          <p className="mt-4 text-lg lg:text-xl text-neutral-600 max-w-2xl mx-auto">
            Explore the fascinating world of backtracking algorithms through interactive visualizations. Watch as problems solve themselves step by step!
          </p>
          <div className="mt-8 flex justify-center gap-4 text-sm font-medium text-neutral-600">
            <div className="flex items-center gap-2 bg-white/70 backdrop-blur-sm px-4 py-2 rounded-full border border-neutral-200"><BookIcon className="w-4 h-4 text-primary" /> Educational</div>
            <div className="flex items-center gap-2 bg-white/70 backdrop-blur-sm px-4 py-2 rounded-full border border-neutral-200"><ZapIcon className="w-4 h-4 text-primary" /> Interactive</div>
            <div className="flex items-center gap-2 bg-white/70 backdrop-blur-sm px-4 py-2 rounded-full border border-neutral-200"><PlayCircleIcon className="w-4 h-4 text-primary" /> Real-Time</div>
          </div>
        </div>
      </header>

      {/* Algorithm Selection Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-neutral-900">Choose Your Algorithm</h2>
          <p className="mt-2 text-neutral-500">Select an algorithm to start your interactive journey</p>
        </div>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {ALGORITHMS.map(algo => (
            <AlgorithmCard
              key={algo.id}
              algorithm={algo}
              onSelect={() => onSelectAlgorithm(algo.id)}
              icon={algorithmIcons[algo.id]}
            />
          ))}
        </div>
      </main>

      {/* Why Learn Section */}
      <section className="bg-neutral-100 py-20">
        <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold text-neutral-900">Why Learn Backtracking?</h2>
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="flex flex-col items-center">
                    <div className="p-4 bg-primary-light text-primary-dark rounded-xl mb-4"><LightbulbIcon className="w-8 h-8"/></div>
                    <h3 className="text-xl font-semibold text-neutral-800">Problem Solving</h3>
                    <p className="text-neutral-600 mt-2">Master the art of systematic problem-solving through exhaustive search and pruning.</p>
                </div>
                <div className="flex flex-col items-center">
                    <div className="p-4 bg-primary-light text-primary-dark rounded-xl mb-4"><ZapIcon className="w-8 h-8"/></div>
                    <h3 className="text-xl font-semibold text-neutral-800">Algorithmic Thinking</h3>
                    <p className="text-neutral-600 mt-2">Develop strong algorithmic intuition and understand when to apply backtracking.</p>
                </div>
                <div className="flex flex-col items-center">
                    <div className="p-4 bg-primary-light text-primary-dark rounded-xl mb-4"><BookIcon className="w-8 h-8"/></div>
                    <h3 className="text-xl font-semibold text-neutral-800">Visual Learning</h3>
                    <p className="text-neutral-600 mt-2">See algorithms in action with step-by-step visualizations and interactive controls.</p>
                </div>
            </div>
        </div>
      </section>

      <footer className="text-center py-8 bg-neutral-50">
        <p className="text-neutral-500">&copy; 2024 Backtracking Visualizer. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
