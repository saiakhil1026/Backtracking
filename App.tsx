
import React, { useState } from 'react';
import LandingPage from './components/LandingPage';
import VisualizationPage from './components/VisualizationPage';
import { ALGORITHMS, type AlgorithmId } from './constants';

const App: React.FC = () => {
  const [selectedAlgorithmId, setSelectedAlgorithmId] = useState<AlgorithmId | null>(null);

  const handleSelectAlgorithm = (id: AlgorithmId) => {
    setSelectedAlgorithmId(id);
  };

  const handleBack = () => {
    setSelectedAlgorithmId(null);
  };

  const selectedAlgorithm = ALGORITHMS.find(algo => algo.id === selectedAlgorithmId);

  return (
    <div className="min-h-screen bg-neutral-50 font-sans">
      {selectedAlgorithm ? (
        <VisualizationPage
          algorithm={selectedAlgorithm}
          onBack={handleBack}
        />
      ) : (
        <LandingPage onSelectAlgorithm={handleSelectAlgorithm} />
      )}
    </div>
  );
};

export default App;
