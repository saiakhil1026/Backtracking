
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { type NQueensStep, type NQueensBoard } from '../../types';
import Card from '../common/Card';

const NQueensVisualizer: React.FC = () => {
    const [boardSize, setBoardSize] = useState<number>(8);
    const [steps, setSteps] = useState<NQueensStep[]>([]);
    const [currentStep, setCurrentStep] = useState<number>(0);
    const [speed, setSpeed] = useState<number>(500);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);

    const generateSteps = useCallback((size: number) => {
        const localSteps: NQueensStep[] = [];
        const board: NQueensBoard = Array(size).fill(null).map(() => Array(size).fill(0));
        
        const isSafe = (row: number, col: number, currentBoard: NQueensBoard) => {
            for (let i = 0; i < col; i++) {
                if (currentBoard[row][i] === 1) return false;
            }
            for (let i = row, j = col; i >= 0 && j >= 0; i--, j--) {
                if (currentBoard[i][j] === 1) return false;
            }
            for (let i = row, j = col; j >= 0 && i < size; i++, j--) {
                if (currentBoard[i][j] === 1) return false;
            }
            return true;
        };

        const getQueensAndConflicts = (b: NQueensBoard, checkRow?: number, checkCol?: number) => {
            const queens: [number, number][] = [];
            const conflicts: [number, number][] = [];
            
            for (let r = 0; r < size; r++) {
                for (let c = 0; c < size; c++) {
                    if (b[r][c] === 1) {
                        queens.push([r, c]);
                    }
                }
            }

            if(checkRow !== undefined && checkCol !== undefined) {
                 for (const [qr, qc] of queens) {
                    if (qr === checkRow || qc === checkCol || Math.abs(qr - checkRow) === Math.abs(qc - checkCol)) {
                       if(!conflicts.some(c => c[0] === qr && c[1] === qc)) conflicts.push([qr, qc]);
                    }
                }
            }
            return { queens, conflicts };
        }

        const solve = (col: number): boolean => {
            if (col >= size) {
                const { queens } = getQueensAndConflicts(board);
                localSteps.push({
                    board: JSON.parse(JSON.stringify(board)),
                    message: `Solution found! All ${size} queens placed.`,
                    status: 'Solution Found',
                    row: -1, col: -1,
                    queensPlaced: queens,
                });
                return true;
            }

            for (let row = 0; row < size; row++) {
                const { queens } = getQueensAndConflicts(board);
                localSteps.push({
                    board: JSON.parse(JSON.stringify(board)),
                    message: `Attempting to place queen at row ${row}, column ${col}.`,
                    status: 'Exploring',
                    row, col,
                    queensPlaced: queens,
                });
                
                if (isSafe(row, col, board)) {
                    board[row][col] = 1;
                    const { queens: newQueens } = getQueensAndConflicts(board);
                    localSteps.push({
                        board: JSON.parse(JSON.stringify(board)),
                        message: `Queen placed at (${row}, ${col}). Moving to next column.`,
                        status: 'Exploring',
                        row, col,
                        queensPlaced: newQueens
                    });

                    if (solve(col + 1)) {
                        return true;
                    }

                    board[row][col] = 0; // Backtrack
                    const { queens: backtrackQueens } = getQueensAndConflicts(board);
                     localSteps.push({
                        board: JSON.parse(JSON.stringify(board)),
                        message: `Failed to find solution from (${row}, ${col}). Backtracking.`,
                        status: 'Backtracking',
                        row, col,
                        queensPlaced: backtrackQueens,
                    });
                } else {
                     const { queens: conflictQueens, conflicts } = getQueensAndConflicts(board, row, col);
                     localSteps.push({
                        board: JSON.parse(JSON.stringify(board)),
                        message: `Conflict at row ${row}, column ${col}. Trying next row.`,
                        status: 'Backtracking',
                        row, col,
                        queensPlaced: conflictQueens,
                        conflicts,
                    });
                }
            }
            return false;
        };

        solve(0);
        
        if (localSteps[localSteps.length-1]?.status !== 'Solution Found') {
            const { queens } = getQueensAndConflicts(board);
             localSteps.push({
                board: JSON.parse(JSON.stringify(board)),
                message: `No solution found for a ${size}x${size} board.`,
                status: 'Backtracking',
                row: -1, col: -1,
                queensPlaced: queens,
            });
        }

        setSteps(localSteps);
        setCurrentStep(0);
    }, []);

    useEffect(() => {
        generateSteps(boardSize);
    }, [boardSize, generateSteps]);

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
    const handleBoardSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setIsPlaying(false);
        const newSize = Number(e.target.value);
        if (newSize >= 4 && newSize <= 10) {
            setBoardSize(newSize);
        }
    };
    const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => setSpeed(1000 - Number(e.target.value));

    const currentBoardState = useMemo(() => steps[currentStep], [steps, currentStep]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Exploring': return 'text-blue-500';
            case 'Solution Found': return 'text-green-500';
            case 'Backtracking': return 'text-red-500';
            default: return 'text-neutral-500';
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Panel */}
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
                        <input type="range" min="0" max="950" value={1000 - speed} onChange={handleSpeedChange} className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer" />
                        <span className="text-xs text-neutral-500">{1001-speed}ms delay</span>
                    </div>
                     <div className="mt-4">
                        <label className="text-sm font-medium text-neutral-600 flex justify-between items-center">
                            <span>Board Size</span>
                            <span className="font-semibold text-neutral-700">{boardSize}x{boardSize}</span>
                        </label>
                        <div className="flex items-center gap-2 mt-2">
                            <input 
                                type="range" 
                                min="4" 
                                max="10" 
                                value={boardSize} 
                                onChange={handleBoardSizeChange} 
                                className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                                aria-label="Board size slider"
                            />
                            <input
                                type="number"
                                min="4"
                                max="10"
                                value={boardSize}
                                onChange={handleBoardSizeChange}
                                className="w-16 p-1 text-center border border-neutral-300 rounded-md"
                                aria-label="Board size input"
                            />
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
                            <div className="bg-primary h-2.5 rounded-full" style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}></div>
                        </div>
                    </div>
                </Card>

                 <Card title="About" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
                     <p className="text-sm text-neutral-600">
                        The N-Queens problem is a classic example of backtracking. We place queens one by one in different columns, starting from the leftmost column. When we place a queen in a column, we check for clashes with already placed queens. If we find a row for which there is no clash, we mark this row and column as part of the solution. If we do not find such a row, we backtrack and return false.
                     </p>
                     <div className="mt-4 space-y-1 text-sm">
                        <p><strong>Time Complexity:</strong> O(N!)</p>
                        <p><strong>Space Complexity:</strong> O(N²)</p>
                     </div>
                </Card>
            </div>
            
            {/* Right Panel */}
            <div className="lg:col-span-2 bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
                 <h3 className="font-semibold text-neutral-800">Visualization</h3>
                 <p className="text-sm text-neutral-500 h-10">{currentBoardState?.message || 'Starting...'}</p>
                 <div className="mt-4 flex flex-col items-center">
                    <div className="flex items-center gap-4 mb-4">
                        <span className="font-semibold">Status:</span>
                        <span className={`font-bold ${getStatusColor(currentBoardState?.status)}`}>{currentBoardState?.status}</span>
                    </div>

                    <div className="aspect-square w-full max-w-lg bg-neutral-200 p-2 rounded-md" style={{ display: 'grid', gridTemplateColumns: `repeat(${boardSize}, 1fr)`}}>
                         {currentBoardState?.board.map((row, rIdx) => 
                            row.map((cell, cIdx) => {
                                const isLight = (rIdx + cIdx) % 2 === 0;
                                const isQueen = cell === 1;
                                const isAttempting = currentBoardState.row === rIdx && currentBoardState.col === cIdx;
                                const isConflict = currentBoardState.conflicts?.some(c => c[0] === rIdx && c[1] === cIdx);

                                let bgColor = isLight ? 'bg-neutral-50' : 'bg-neutral-300';
                                if(isQueen) bgColor = 'bg-blue-300';
                                if(isAttempting) bgColor = 'bg-yellow-300';
                                if(isConflict) bgColor = 'bg-red-400';
                                
                                return (
                                    <div key={`${rIdx}-${cIdx}`} className={`w-full aspect-square flex items-center justify-center ${bgColor} transition-colors duration-300`}>
                                        {isQueen && <span className="text-3xl" style={{fontSize: `${32/boardSize}rem`}}>♛</span>}
                                    </div>
                                );
                            })
                        )}
                    </div>
                     <div className="mt-4 text-sm text-neutral-600 flex gap-8">
                         <span>Queens placed: ({currentBoardState?.queensPlaced.map(([r, c]) => `(${r},${c})`).join(', ') || 'None'})</span>
                         <span>Attempting: ({currentBoardState?.row !== -1 ? `${currentBoardState?.row}, ${currentBoardState?.col}` : 'N/A'})</span>
                     </div>
                 </div>
            </div>
        </div>
    );
};

export default NQueensVisualizer;
