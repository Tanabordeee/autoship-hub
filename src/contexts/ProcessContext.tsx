import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ProcessContextType {
    activeProcess: string | null;
    setActiveProcess: (process: string | null) => void;
}

const ProcessContext = createContext<ProcessContextType | undefined>(undefined);

export function ProcessProvider({ children }: { children: ReactNode }) {
    const [activeProcess, setActiveProcessState] = useState<string | null>('proforma_invoice');

    useEffect(() => {
        // Restore from localStorage on mount
        const storedProcess = localStorage.getItem('activeProcess');
        if (storedProcess) {
            setActiveProcessState(storedProcess);
        }
    }, []);

    const setActiveProcess = (process: string | null) => {
        setActiveProcessState(process);
        if (process) {
            localStorage.setItem('activeProcess', process);
        } else {
            localStorage.removeItem('activeProcess');
        }
    };

    return (
        <ProcessContext.Provider value={{ activeProcess, setActiveProcess }}>
            {children}
        </ProcessContext.Provider>
    );
}

export function useProcess() {
    const context = useContext(ProcessContext);
    if (context === undefined) {
        throw new Error('useProcess must be used within a ProcessProvider');
    }
    return context;
}
