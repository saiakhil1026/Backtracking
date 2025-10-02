import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { type MazeStep, type MazeGrid } from '../../types';
import Card from '../common/Card';

const MazeVisualizer: React.FC = () => {
    const [maze, setMaze] = useState<MazeGrid>([]);
    const [mazeDimensions, setMazeDimensions] = useState({ width: 15, height: 11 });
    const [steps, setSteps] = useState<MazeStep[]>([]);
    const [currentStep, setCurrentStep] = useState<number>(0);
    const [speed, setSpeed] = useState<number>(200);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);

    const generateNewMaze = useCallback((width: number, height: number): MazeGrid => {
        // Ensure odd dimensions for a proper maze structure
        const w = width % 2 === 0 ? width + 1 : width;
        const h = height % 2 === 0 ? height + 1 : height;

        const newMaze: MazeGrid = Array.from({ length: h }, () => Array(w).fill(1)); // 1 for wall
        const stack: [number, number][] = [];

        // Start carving from (1, 1)
        const startX = 1;
        const startY = 1;
        newMaze[startY][startX] = 0; // 0 for path
        stack.push([startX, startY]);

        while (stack.length > 0) {
            const [cx, cy] = stack[stack.length - 1];
            const neighbors: [number, number, string][] = [];

            // Check neighbors (2 cells away)
            if (cy - 2 >= 0 && newMaze[cy - 2][cx] === 1) neighbors.push([cx, cy - 2, 'N']);
            if (cy + 2 < h && newMaze[cy + 2][cx] === 1) neighbors.push([cx, cy + 2, 'S']);
            if (cx + 2 < w && newMaze[cy][cx + 2] === 1) neighbors.push([cx + 2, cy, 'E']);
            if (cx - 2 >= 0 && newMaze[cy][cx - 2] === 1) neighbors.push([cx - 2, cy, 'W']);
            
            if (neighbors.length > 0) {
                const [nx, ny, dir] = neighbors[Math.floor(Math.random() * neighbors.length)];
                
                if (dir === 'N') newMaze[cy - 1][cx] = 0;
                if (dir === 'S') newMaze[cy + 1][cx] = 0;
                if (dir === 'E') newMaze[cy][cx + 1] = 0;
                if (dir === 'W') newMaze[cy][cx - 1] = 0;

                newMaze[ny][nx] = 0;
                stack.push([nx, ny]);
            } else {
                stack.pop();
            }
        }
        
        // Set start (2) and end (3) points
        newMaze[1][1] = 2;
        newMaze[h - 2][w - 2] = 3;
        
        return newMaze;
    }, []);

    const handleGenerateMaze = useCallback(() => {
        setIsPlaying(false);
        const newMaze = generateNewMaze(mazeDimensions.width, mazeDimensions.height);
        setMaze(newMaze);
    }, [generateNewMaze, mazeDimensions]);

    useEffect(() => {
        handleGenerateMaze();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const generateSteps = useCallback((gridToSolve: MazeGrid) => {
        if (!gridToSolve || gridToSolve.length === 0) {
            setSteps([]);
            setCurrentStep(0);
            return;
        }

        const localSteps: MazeStep[] = [];
        const grid: MazeGrid = JSON.parse(JSON.stringify(gridToSolve));
        const rows = grid.length;
        const cols = grid[0].length;
        let start: [number, number] = [0, 0];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (grid[r][c] === 2) start = [r, c];
            }
        }

        const solve = (row: number, col: number, path: [number, number][]): boolean => {
            if (row < 0 || row >= rows || col < 0 || col >= cols || grid[row][col] === 1 || grid[row][col] === 4) {
                return false;
            }
            
            const newPos: [number, number] = [row, col];
            const currentPath = [...path, newPos];
            
            if (grid[row][col] === 3) {
                currentPath.forEach(([r, c]) => {
                    if (grid[r][c] !== 2 && grid[r][c] !== 3) grid[r][c] = 5;
                });
                localSteps.push({ grid: JSON.parse(JSON.stringify(grid)), message: 'Solution Found!', status: 'Solution Found', currentPosition: [row, col], path: currentPath });
                return true;
            }

            if (grid[row][col] !== 2) grid[row][col] = 4; // Mark as visited

            localSteps.push({ grid: JSON.parse(JSON.stringify(grid)), message: `Exploring from (${row}, ${col})`, status: 'Exploring', currentPosition: [row, col], path: currentPath });

            const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // R, D, L, U
            for (const [dr, dc] of directions) {
                if (solve(row + dr, col + dc, currentPath)) {
                    return true;
                }
            }
            
            if (grid[row][col] !== 2) grid[row][col] = 0; // Backtrack
            localSteps.push({ grid: JSON.parse(JSON.stringify(grid)), message: `Dead end at (${row}, ${col}). Backtracking.`, status: 'Stuck', currentPosition: [row, col], path: path });

            return false;
        };
        
        solve(start[0], start[1], []);
        setSteps(localSteps);
        setCurrentStep(0);
    }, []);

    useEffect(() => {
        generateSteps(maze);
    }, [maze, generateSteps]);

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | null = null;
        if (isPlaying && currentStep < steps.length - 1) {
            timer = setTimeout(() => {
                setCurrentStep(prev => prev + 1);
            }, speed);
        } else {
            setIsPlaying(false);
        }
        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [isPlaying, currentStep, steps.length, speed]);
    
    const handlePlayPause = () => setIsPlaying(!isPlaying);
    const handleReset = () => {
        setIsPlaying(false);
        setCurrentStep(0);
    };
    const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => setSpeed(500 - Number(e.target.value));
    const handleDimensionChange = (dim: 'width' | 'height') => (e: React.ChangeEvent<HTMLInputElement>) => {
        setIsPlaying(false);
        setMazeDimensions(prev => ({ ...prev, [dim]: Number(e.target.value) }));
    };

    const currentMazeState = useMemo(() => steps[currentStep], [steps, currentStep]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Exploring': return 'text-blue-500';
            case 'Solution Found': return 'text-green-500';
            case 'Stuck': return 'text-red-500';
            default: return 'text-neutral-500';
        }
    };
    
    const cellColors = ['bg-white', 'bg-neutral-800', 'bg-yellow-400', 'bg-green-500', 'bg-blue-200', 'bg-green-300'];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 flex flex-col gap-6">
                <Card title="Controls" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 16v-2m8-8h2M4 12H2m15.364 6.364l1.414 1.414M4.222 4.222l1.414 1.414m14.142 0l-1.414 1.414M5.636 18.364l-1.414 1.414" /></svg>}>
                    <div className="flex items-center gap-4">
                        <button onClick={handlePlayPause} className="bg-neutral-800 text-white px-6 py-2 rounded-lg font-semibold flex-grow">{isPlaying ? 'Pause' : 'Play'}</button>
                        <button onClick={handleReset} className="p-2.5 bg-neutral-200 rounded-lg hover:bg-neutral-300 transition-colors">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-neutral-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5" /><path d="M20 4L15 9M4 20l5-5" /></svg>
                        </button>
                    </div>
                    <div className="mt-4">
                        <label className="text-sm font-medium text-neutral-600">Speed</label>
                        <input type="range" min="0" max="490" value={500 - speed} onChange={handleSpeedChange} className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer" />
                        <span className="text-xs text-neutral-500">{501-speed}ms delay</span>
                    </div>
                     <div className="mt-4 pt-4 border-t border-neutral-200">
                        <label className="text-sm font-medium text-neutral-600">Maze Dimensions</label>
                        <div className="space-y-2 mt-2">
                             <div>
                                 <div className="flex justify-between text-xs text-neutral-500"><span>Width:</span> <span>{mazeDimensions.width}</span></div>
                                 <input type="range" min="7" max="31" step="2" value={mazeDimensions.width} onChange={handleDimensionChange('width')} className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer" />
                             </div>
                             <div>
                                 <div className="flex justify-between text-xs text-neutral-500"><span>Height:</span> <span>{mazeDimensions.height}</span></div>
                                 <input type="range" min="7" max="21" step="2" value={mazeDimensions.height} onChange={handleDimensionChange('height')} className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer" />
                             </div>
                        </div>
                    </div>
                    <button onClick={handleGenerateMaze} className="w-full mt-4 bg-primary text-white font-semibold py-2 rounded-lg hover:bg-primary-dark transition-colors">
                        Generate New Maze
                    </button>
                </Card>
                 <Card title="Progress" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
                    <div>
                        <div className="flex justify-between text-sm font-medium text-neutral-600">
                            <span>Step</span>
                            <span>{steps.length > 0 ? currentStep + 1 : 0} / {steps.length}</span>
                        </div>
                        <div className="w-full bg-neutral-200 rounded-full h-2.5 mt-2">
                            <div className="bg-primary h-2.5 rounded-full" style={{ width: `${steps.length > 0 ? ((currentStep + 1) / steps.length) * 100 : 0}%` }}></div>
                        </div>
                    </div>
                </Card>
                <Card title="About" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
                     <p className="text-sm text-neutral-600">Maze solving with backtracking explores all possible paths from the starting position. At each step, we try moving in all four directions. If a path leads to the destination, we've found a solution. If a path leads to a dead end, we backtrack and try a different direction.</p>
                     <div className="mt-4 space-y-1 text-sm">
                        <p><strong>Time Complexity:</strong> O(4^(n*m))</p>
                        <p><strong>Space Complexity:</strong> O(n*m)</p>
                     </div>
                </Card>
            </div>
            <div className="lg:col-span-2 bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
                 <h3 className="font-semibold text-neutral-800">Visualization</h3>
                 <p className="text-sm text-neutral-500 h-10">{currentMazeState?.message || 'Generating maze...'}</p>
                 <div className="mt-4 flex flex-col items-center">
                    <div className="flex items-center gap-4 mb-4">
                        <span className="font-semibold">Status:</span>
                        <span className={`font-bold ${getStatusColor(currentMazeState?.status)}`}>{currentMazeState?.status}</span>
                    </div>
                     {currentMazeState?.grid ? (
                     <div className="w-full max-w-lg bg-neutral-200 p-1 rounded-md grid" style={{ gridTemplateColumns: `repeat(${currentMazeState.grid[0].length}, 1fr)` }}>
                         {currentMazeState.grid.map((row, rIdx) => 
                            row.map((cell, cIdx) => (
                                <div key={`${rIdx}-${cIdx}`} className={`aspect-square border-t border-l border-neutral-300 ${cellColors[cell]}`}>
                                    {currentMazeState.currentPosition[0] === rIdx && currentMazeState.currentPosition[1] === cIdx && cell !== 2 && cell !== 3 && <div className="w-full h-full bg-blue-500 rounded-full scale-50"></div>}
                                </div>
                            ))
                        )}
                    </div>
                     ) : <div className="w-full max-w-lg aspect-square bg-neutral-100 flex items-center justify-center">Loading Maze...</div>}
                    <div className="mt-4 flex items-center justify-center gap-6 text-sm">
                        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-yellow-400 border border-neutral-300"></div> Start</div>
                        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-green-500 border border-neutral-300"></div> End</div>
                        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-green-300 border border-neutral-300"></div> Path</div>
                        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-blue-200 border border-neutral-300"></div> Visited</div>
                        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-neutral-800 border border-neutral-300"></div> Wall</div>
                    </div>
                     <div className="mt-2 text-sm text-neutral-600">
                         Current Position: ({currentMazeState?.currentPosition.join(', ')}) | Path Length: {currentMazeState?.path.length || 0} steps
                     </div>
                 </div>
            </div>
        </div>
    );
};

export default MazeVisualizer;
