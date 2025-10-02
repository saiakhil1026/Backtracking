import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { type KnapsackStep, type KnapsackItem, type Algorithm } from '../../types';
import Card from '../common/Card';

const KnapsackVisualizer: React.FC<{ algorithm: Algorithm }> = ({ algorithm }) => {
    const [items, setItems] = useState<KnapsackItem[]>([
        { id: 1, weight: 2, value: 3 },
        { id: 2, weight: 3, value: 4 },
        { id: 3, weight: 4, value: 5 },
        { id: 4, weight: 5, value: 6 },
    ]);
    const [newItemWeight, setNewItemWeight] = useState('');
    const [newItemValue, setNewItemValue] = useState('');
    const [capacity, setCapacity] = useState<number>(8);
    const [steps, setSteps] = useState<KnapsackStep[]>([]);
    const [currentStep, setCurrentStep] = useState<number>(0);
    const [speed, setSpeed] = useState<number>(500);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [draggedItemId, setDraggedItemId] = useState<number | null>(null);

    const generateSteps = useCallback((cap: number, itemsToSolve: KnapsackItem[]) => {
        if (itemsToSolve.length === 0) {
            setSteps([]);
            setCurrentStep(0);
            return;
        }
        const localSteps: KnapsackStep[] = [];
        let bestValue = 0;
        let bestSelection: KnapsackItem[] = [];

        const solve = (index: number, currentWeight: number, currentValue: number, currentSelection: KnapsackItem[]) => {
            if (index === itemsToSolve.length) {
                if (currentValue > bestValue) {
                    bestValue = currentValue;
                    bestSelection = [...currentSelection];
                }
                return;
            }

            const item = itemsToSolve[index];
            const itemStates = itemsToSolve.reduce((acc, i) => ({...acc, [i.id]: currentSelection.includes(i) ? 'Included' : 'Considering'}), {});
            
            // Exclude item
            localSteps.push({
                message: `Considering Item ${item.id}. First, exploring without it.`,
                decision: 'Excluding',
                currentItemIndex: index, currentWeight, currentValue, currentSelection,
                bestValue, bestSelection, itemStates: {...itemStates, [item.id]: 'Excluded'}
            });
            solve(index + 1, currentWeight, currentValue, currentSelection);

            // Include item
            if (currentWeight + item.weight <= cap) {
                currentSelection.push(item);
                localSteps.push({
                    message: `Exploring with Item ${item.id}. Weight is within capacity.`,
                    decision: 'Including',
                    currentItemIndex: index,
                    currentWeight: currentWeight + item.weight,
                    currentValue: currentValue + item.value,
                    currentSelection: [...currentSelection],
                    bestValue, bestSelection,
                    itemStates: {...itemStates, [item.id]: 'Included'}
                });
                solve(index + 1, currentWeight + item.weight, currentValue + item.value, currentSelection);
                currentSelection.pop(); // Backtrack
            } else {
                 localSteps.push({
                    message: `Cannot include Item ${item.id} - would exceed capacity.`,
                    decision: 'Weight constraint violated - excluding item',
                    currentItemIndex: index, currentWeight, currentValue, currentSelection,
                    bestValue, bestSelection, itemStates: {...itemStates, [item.id]: 'Violated'}
                });
            }
        };

        solve(0, 0, 0, []);
         localSteps.push({
            message: `Finished exploring all combinations.`,
            decision: `Final solution found.`,
            currentItemIndex: -1, currentWeight: 0, currentValue: 0, currentSelection: [],
            bestValue, bestSelection, itemStates: {}
        });
        setSteps(localSteps);
        setCurrentStep(0);
    }, []);

    useEffect(() => {
        generateSteps(capacity, items);
    }, [capacity, items, generateSteps]);

     useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | null = null;
        if (isPlaying && currentStep < steps.length - 1) {
            timer = setTimeout(() => setCurrentStep(prev => prev + 1), speed);
        } else {
            setIsPlaying(false);
        }
        return () => { if (timer) clearTimeout(timer); };
    }, [isPlaying, currentStep, steps.length, speed]);
    
    const handlePlayPause = () => setIsPlaying(!isPlaying);
    const handleReset = () => { setIsPlaying(false); setCurrentStep(0); };
    const handleCapacityChange = (e: React.ChangeEvent<HTMLInputElement>) => { setIsPlaying(false); setCapacity(Number(e.target.value)); };
    const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => setSpeed(1000 - Number(e.target.value));

    const handleAddItem = (e: React.FormEvent) => {
        e.preventDefault();
        const weight = parseInt(newItemWeight, 10);
        const value = parseInt(newItemValue, 10);

        if (isNaN(weight) || isNaN(value) || weight <= 0 || value <= 0) {
            alert("Please enter valid positive numbers for weight and value.");
            return;
        }

        const newId = items.length > 0 ? Math.max(...items.map(item => item.id)) + 1 : 1;
        const newItem: KnapsackItem = { id: newId, weight, value };

        setItems(prevItems => [...prevItems, newItem]);
        setNewItemWeight('');
        setNewItemValue('');
    };

    const handleRemoveItem = (idToRemove: number) => {
        setItems(prevItems => prevItems.filter(item => item.id !== idToRemove));
    };

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, id: number) => {
        e.dataTransfer.setData('text/plain', id.toString());
        setDraggedItemId(id);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetId: number) => {
        e.preventDefault();
        const sourceId = Number(e.dataTransfer.getData('text/plain'));
        setDraggedItemId(null);
        if (sourceId === targetId) return;

        setItems(prevItems => {
            const newItems = [...prevItems];
            const sourceIndex = newItems.findIndex(item => item.id === sourceId);
            const targetIndex = newItems.findIndex(item => item.id === targetId);

            if (sourceIndex === -1 || targetIndex === -1) return prevItems;

            const [movedItem] = newItems.splice(sourceIndex, 1);
            newItems.splice(targetIndex, 0, movedItem);
            
            return newItems;
        });
    };

    const handleDragEnd = () => {
        setDraggedItemId(null);
    };

    const currentKnapsackState = useMemo(() => steps[currentStep], [steps, currentStep]);

    const getItemCardStyle = (state: string) => {
        switch(state) {
            case 'Included': return 'border-green-500 bg-green-50';
            case 'Excluded': return 'border-red-500 bg-red-50';
            case 'Violated': return 'border-red-500 bg-red-50 opacity-60';
            case 'Considering': return 'border-yellow-500 bg-yellow-50';
            default: return 'border-neutral-200 bg-white';
        }
    }

    if (!currentKnapsackState && steps.length > 0) return null;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
             <div className="lg:col-span-1 flex flex-col gap-6">
                <Card title="Controls" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 16v-2m8-8h2M4 12H2m15.364 6.364l1.414 1.414M4.222 4.222l1.414 1.414m14.142 0l-1.414 1.414M5.636 18.364l-1.414 1.414" /></svg>}>
                    <div className="flex items-center gap-4">
                        <button onClick={handlePlayPause} className="bg-neutral-800 text-white px-6 py-2 rounded-lg font-semibold flex-grow" disabled={items.length === 0}>{isPlaying ? 'Pause' : 'Play'}</button>
                        <button onClick={handleReset} className="p-2.5 bg-neutral-200 rounded-lg hover:bg-neutral-300 transition-colors" disabled={items.length === 0}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-neutral-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 4L15 9M4 20l5-5" />
                            </svg>
                        </button>
                    </div>
                    <div className="mt-4"><label className="text-sm font-medium text-neutral-600">Speed</label><input type="range" min="0" max="950" value={1000 - speed} onChange={handleSpeedChange} className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer" /><span className="text-xs text-neutral-500">{1001-speed}ms delay</span></div>
                    <div className="mt-4"><label className="text-sm font-medium text-neutral-600">Knapsack Capacity</label><input type="range" min="5" max="20" value={capacity} onChange={handleCapacityChange} className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer" /><span className="text-xs text-neutral-500">{capacity} max weight</span></div>
                </Card>
                <Card title="Progress" icon={
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                }>
                    <div><div className="flex justify-between text-sm font-medium text-neutral-600"><span>Step</span><span>{steps.length > 0 ? currentStep + 1 : 0} / {steps.length}</span></div><div className="w-full bg-neutral-200 rounded-full h-2.5 mt-2"><div className="bg-primary h-2.5 rounded-full" style={{ width: `${steps.length > 0 ? ((currentStep + 1) / steps.length) * 100 : 0}%` }}></div></div></div>
                </Card>
                
                <Card title="Manage Items" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
                    <form onSubmit={handleAddItem} className="flex items-end gap-2">
                        <div className="flex-grow">
                            <label htmlFor="weight" className="text-xs font-medium text-neutral-600">Weight</label>
                            <input id="weight" type="number" value={newItemWeight} onChange={(e) => setNewItemWeight(e.target.value)} placeholder="e.g. 5" className="w-full p-2 border border-neutral-300 rounded-md mt-1 text-sm"/>
                        </div>
                        <div className="flex-grow">
                            <label htmlFor="value" className="text-xs font-medium text-neutral-600">Value</label>
                            <input id="value" type="number" value={newItemValue} onChange={(e) => setNewItemValue(e.target.value)} placeholder="e.g. 10" className="w-full p-2 border border-neutral-300 rounded-md mt-1 text-sm"/>
                        </div>
                        <button type="submit" className="bg-primary text-white px-4 py-2 rounded-md font-semibold text-sm hover:bg-primary-dark transition-colors h-[42px]">Add</button>
                    </form>
                    <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
                        {items.map(item => (
                            <div
                                key={item.id}
                                draggable
                                onDragStart={(e) => handleDragStart(e, item.id)}
                                onDragOver={handleDragOver}
                                onDrop={(e) => handleDrop(e, item.id)}
                                onDragEnd={handleDragEnd}
                                className={`flex justify-between items-center bg-neutral-100 p-2 rounded-md text-sm cursor-grab transition-all ${
                                    draggedItemId === item.id ? 'opacity-30 scale-105 shadow-lg' : 'opacity-100'
                                }`}
                            >
                                <div className="flex items-center gap-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16m-7 6h7" />
                                    </svg>
                                    <span>ID: {item.id} (W: {item.weight}, V: {item.value})</span>
                                </div>
                                <button onClick={() => handleRemoveItem(item.id)} className="p-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-500 hover:text-red-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card title="About" icon={
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                }>
                    <p className="text-sm text-neutral-600">{algorithm.about}</p>
                    <div className="mt-4 text-sm"><strong>Time:</strong> {algorithm.complexity}, <strong>Space:</strong> {algorithm.spaceComplexity}</div>
                </Card>
            </div>
            <div className="lg:col-span-2 bg-white rounded-xl border p-6 flex flex-col gap-6">
                {steps.length > 0 && currentKnapsackState ? (
                <>
                <div className="text-center">
                    <p className="text-red-600 font-bold text-lg h-6">{currentKnapsackState.message}</p>
                    <p className="text-neutral-500">Decision: {currentKnapsackState.decision}</p>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                    {[
                        { label: 'Current Weight', value: currentKnapsackState.currentWeight, max: capacity, color: 'bg-secondary' },
                        { label: 'Current Value', value: currentKnapsackState.currentValue, max: 30, color: 'bg-primary' },
                        { label: 'Best Solution', value: currentKnapsackState.bestValue, max: 30, color: 'bg-yellow-500' }
                    ].map(m => (
                        <div key={m.label} className="bg-neutral-50 p-4 rounded-lg">
                            <p className="text-sm text-neutral-500">{m.label}</p>
                            <p className="text-3xl font-bold">{m.value}</p>
                            {m.label.includes('Weight') && <p className="text-xs text-neutral-400">of {capacity} capacity</p>}
                            {m.label.includes('Value') && <p className="text-xs text-neutral-400">total value</p>}
                             {m.label.includes('Solution') && <p className="text-xs text-neutral-400">weight: {currentKnapsackState.bestSelection.reduce((s, i) => s + i.weight, 0)}/{capacity}</p>}
                            <div className="w-full bg-neutral-200 h-2 mt-2"><div className={`${m.color} h-2`} style={{ width: `${(m.value / m.max) * 100}%` }}></div></div>
                        </div>
                    ))}
                </div>
                <div>
                    <h4 className="font-semibold mb-2">Items</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {items.map(item => (
                            <div key={item.id} className={`p-3 border-2 rounded-lg transition-all ${getItemCardStyle(currentKnapsackState.itemStates[item.id] || '')}`}>
                                <div className="flex justify-between items-center font-bold">
                                    <span>Item {item.id}</span>
                                    <span className="text-xs px-2 py-0.5 bg-neutral-200 rounded-full">{currentKnapsackState.itemStates[item.id] || ''}</span>
                                </div>
                                <p className="text-sm">Weight: {item.weight}</p>
                                <p className="text-sm">Value: {item.value}</p>
                                <p className="text-sm font-semibold text-primary">Ratio: {(item.value / item.weight).toFixed(2)}</p>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold">Current Selection:</h4>
                    <div className="flex flex-wrap gap-2 mt-2">{currentKnapsackState.currentSelection.map(i => <span key={i.id} className="bg-blue-200 text-blue-800 text-xs px-2 py-1 rounded">Item {i.id} (W:{i.weight}, V:{i.value})</span>)}</div>
                </div>
                 <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <h4 className="font-semibold text-green-800">⭐ Best Solution Found:</h4>
                    <div className="flex flex-wrap gap-2 mt-2">{currentKnapsackState.bestSelection.map(i => <span key={i.id} className="bg-green-200 text-green-800 text-xs px-2 py-1 rounded">Item {i.id} (W:{i.weight}, V:{i.value})</span>)}</div>
                    <p className="mt-2 font-semibold">Total: Weight {currentKnapsackState.bestSelection.reduce((s, i) => s + i.weight, 0)}, Value {currentKnapsackState.bestValue}</p>
                </div>
                </>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16" /></svg>
                        <h3 className="mt-4 text-xl font-semibold text-neutral-700">No Items to Process</h3>
                        <p className="text-neutral-500">Please add items using the 'Manage Items' control panel to begin the visualization.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default KnapsackVisualizer;