import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { type SudokuStep, type SudokuBoard } from '../../types';
import Card from '../common/Card';

const initialBoards: { [key: number]: SudokuBoard } = {
    4: [
        [1, 0, 4, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 3],
        [0, 2, 0, 1],
    ],
    9: [
        [5, 3, 0, 0, 7, 0, 0, 0, 0],
        [6, 0, 0, 1, 9, 5, 0, 0, 0],
        [0, 9, 8, 0, 0, 0, 0, 6, 0],
        [8, 0, 0, 0, 6, 0, 0, 0, 3],
        [4, 0, 0, 8, 0, 3, 0, 0, 1],
        [7, 0, 0, 0, 2, 0, 0, 0, 6],
        [0, 6, 0, 0, 0, 0, 2, 8, 0],
        [0, 0, 0, 4, 1, 9, 0, 0, 5],
        [0, 0, 0, 0, 8, 0, 0, 7, 9],
    ],
};


const SudokuVisualizer: React.FC = () => {
    const [boardSize, setBoardSize] = useState<number>(9);
    const [initialBoard, setInitialBoard] = useState<SudokuBoard>(initialBoards[9]);
    const [steps, setSteps] = useState<SudokuStep[]>([]);
    const [currentStep, setCurrentStep] = useState<number>(0);
    const [speed, setSpeed] = useState<number>(50);
    const [isPlaying, setIsPlaying] =useState<boolean>(false);

    const generateSteps = useCallback((currentInitialBoard: SudokuBoard) => {
        const localSteps: SudokuStep[] = [];
        const board: SudokuBoard = JSON.parse(JSON.stringify(currentInitialBoard));
        const size = board.length;
        const subgridSize = Math.sqrt(size);
        const isFixed = currentInitialBoard.map(row => row.map(cell => cell !== 0));

        const isSafe = (row: number, col: number, num: number, currentBoard: SudokuBoard) => {
            for (let x = 0; x < size; x++) {
                if (currentBoard[row][x] === num || currentBoard[x][col] === num) {
                    return false;
                }
            }
            const startRow = row - (row % subgridSize);
            const startCol = col - (col % subgridSize);
            for (let i = 0; i < subgridSize; i++) {
                for (let j = 0; j < subgridSize; j++) {
                    if (currentBoard[i + startRow][j + startCol] === num) {
                        return false;
                    }
                }
            }
            return true;
        };
        
        const solve = (): boolean => {
            for (let row = 0; row < size; row++) {
                for (let col = 0; col < size; col++) {
                    if (board[row][col] === 0) {
                        for (let num = 1; num <= size; num++) {
                            localSteps.push({ board: JSON.parse(JSON.stringify(board)), message: `Trying ${num} at (${row}, ${col})`, status: 'Exploring', row, col, num, isFixed });
                            if (isSafe(row, col, num, board)) {
                                board[row][col] = num;
                                localSteps.push({ board: JSON.parse(JSON.stringify(board)), message: `Placed ${num} at (${row}, ${col})`, status: 'Exploring', row, col, num, isFixed });
                                if (solve()) {
                                    return true;
                                }
                                board[row][col] = 0;
                                localSteps.push({ board: JSON.parse(JSON.stringify(board)), message: `Backtracking from (${row}, ${col})`, status: 'Backtracking', row, col, num: 0, isFixed });
                            } else {
                                localSteps.push({ board: JSON.parse(JSON.stringify(board)), message: `${num} is not valid at (${row}, ${col})`, status: 'Invalid', row, col, num, isFixed });
                            }
                        }
                        return false;
                    }
                }
            }
            localSteps.push({ board: JSON.parse(JSON.stringify(board)), message: 'Sudoku solved!', status: 'Solution Found', row: -1, col: -1, num: 0, isFixed });
            return true;
        };

        solve();
        setSteps(localSteps);
        setCurrentStep(0);
    }, []);

    useEffect(() => {
        generateSteps(initialBoard);
    }, [generateSteps, initialBoard]);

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
    const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => setSpeed(100 - Number(e.target.value));
    
    const handleBoardSizeChange = (size: number) => {
        if (size !== boardSize) {
            setIsPlaying(false);
            setBoardSize(size);
            setInitialBoard(initialBoards[size]);
        }
    };

    const currentBoardState = useMemo(() => steps[currentStep], [steps, currentStep]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Exploring': return 'text-blue-500';
            case 'Solution Found': return 'text-green-500';
            case 'Backtracking': case 'Invalid': return 'text-red-500';
            default: return 'text-neutral-500';
        }
    };
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 flex flex-col gap-6">
                 <Card title="Controls" icon={<svg xmlns="http://www.w.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 16v-2m8-8h2M4 12H2m15.364 6.364l1.414 1.414M4.222 4.222l1.414 1.414m14.142 0l-1.414 1.414M5.636 18.364l-1.414 1.414" /></svg>}>
                    <div className="flex items-center gap-4">
                        <button onClick={handlePlayPause} className="bg-neutral-800 text-white px-6 py-2 rounded-lg font-semibold flex-grow">{isPlaying ? 'Pause' : 'Play'}</button>
                        <button onClick={handleReset} className="p-2.5 bg-neutral-200 rounded-lg hover:bg-neutral-300 transition-colors">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-neutral-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5" /><path d="M20 4L15 9M4 20l5-5" /></svg>
                        </button>
                    </div>
                    <div className="mt-4">
                        <label className="text-sm font-medium text-neutral-600">Speed</label>
                        <input type="range" min="0" max="99" value={100 - speed} onChange={handleSpeedChange} className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer" />
                        <span className="text-xs text-neutral-500">{101 - speed}ms delay</span>
                    </div>
                    <div className="mt-4">
                        <label className="text-sm font-medium text-neutral-600">Board Size</label>
                        <div className="flex gap-2 mt-2">
                            {[4, 9].map(size => (
                                <button
                                    key={size}
                                    onClick={() => handleBoardSizeChange(size)}
                                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                                        boardSize === size ? 'bg-primary text-white' : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300'
                                    }`}
                                >
                                    {size}x{size}
                                </button>
                            ))}
                        </div>
                    </div>
                </Card>
                <Card title="Progress" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
                    <div>
                        <div className="flex justify-between text-sm font-medium text-neutral-600">
                            <span>Step</span>
                            <span>{currentStep + 1} / {steps.length}</span>
                        </div>
                        <div className="w-full bg-neutral-200 rounded-full h-2.5 mt-2">
                            <div className="bg-primary h-2.5 rounded-full" style={{ width: `${steps.length > 0 ? ((currentStep + 1) / steps.length) * 100 : 0}%` }}></div>
                        </div>
                    </div>
                </Card>
                <Card title="About" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
                     <p className="text-sm text-neutral-600">Sudoku solving via backtracking involves trying to place digits from 1 to 9 in each empty cell. For each empty cell, we try all numbers. If a number leads to a solution, we keep it. If it doesn't, or if it violates Sudoku rules, we backtrack and try the next number.</p>
                     <div className="mt-4 space-y-1 text-sm">
                        <p><strong>Time Complexity:</strong> O(9^(n*n))</p>
                        <p><strong>Space Complexity:</strong> O(n*n)</p>
                     </div>
                </Card>
            </div>
             <div className="lg:col-span-2 bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
                 <h3 className="font-semibold text-neutral-800">Visualization</h3>
                 <p className="text-sm text-neutral-500 h-10">{currentBoardState?.message || 'Starting...'}</p>
                 <div className="mt-4 flex flex-col items-center">
                    <div className="flex items-center gap-4 mb-4">
                        <span className="font-semibold">Status:</span>
                        <span className={`font-bold ${getStatusColor(currentBoardState?.status)}`}>{currentBoardState?.status}</span>
                    </div>
                     <div className="aspect-square w-full max-w-md bg-neutral-200 p-1 rounded-md grid" style={{ gridTemplateColumns: `repeat(${boardSize}, 1fr)` }}>
                         {currentBoardState?.board.map((row, rIdx) => 
                            row.map((cell, cIdx) => {
                                const subgridSize = Math.sqrt(boardSize);
                                const isFixed = currentBoardState.isFixed[rIdx][cIdx];
                                const isCurrent = currentBoardState.row === rIdx && currentBoardState.col === cIdx;
                                
                                let cellClasses = "w-full aspect-square flex items-center justify-center font-bold transition-colors duration-200";
                                cellClasses += boardSize === 9 ? ' text-xl' : ' text-2xl';

                                cellClasses += (rIdx % subgridSize === subgridSize - 1 && rIdx !== boardSize - 1) ? " border-b-2 border-neutral-400" : " border-b border-neutral-300";
                                cellClasses += (cIdx % subgridSize === subgridSize - 1 && cIdx !== boardSize - 1) ? " border-r-2 border-neutral-400" : " border-r border-neutral-300";

                                if (rIdx === 0) cellClasses += " border-t-2 border-neutral-400";
                                if (cIdx === 0) cellClasses += " border-l-2 border-neutral-400";
                                if (rIdx === boardSize - 1) cellClasses += " border-b-2 border-neutral-400";
                                if (cIdx === boardSize - 1) cellClasses += " border-r-2 border-neutral-400";

                                if (isCurrent) {
                                    cellClasses += " bg-yellow-200";
                                } else if (isFixed) {
                                    cellClasses += " bg-neutral-100 text-neutral-800";
                                } else {
                                     cellClasses += " bg-white text-blue-600";
                                }
                                
                                return (
                                    <div key={`${rIdx}-${cIdx}`} className={cellClasses}>
                                        {cell !== 0 ? cell : ''}
                                    </div>
                                );
                            })
                        )}
                    </div>
                 </div>
            </div>
        </div>
    );
};

export default SudokuVisualizer;