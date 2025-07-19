"use client"

import React, { createContext, useContext, useState } from 'react'

interface CursorContextType {
    cursorVariant: 'default' | 'hover' | 'click'
    setCursorVariant: (variant: 'default' | 'hover' | 'click') => void
    cursorText: string
    setCursorText: (text: string) => void
}

const CursorContext = createContext<CursorContextType | undefined>(undefined)

export const useCursorContext = () => {
    const context = useContext(CursorContext)
    if (!context) {
        throw new Error('useCursorContext must be used within a CursorProvider')
    }
    return context
}

interface CursorProviderProps {
    children: React.ReactNode
}

export const CursorProvider: React.FC<CursorProviderProps> = ({ children }) => {
    const [cursorVariant, setCursorVariant] = useState<'default' | 'hover' | 'click'>('default')
    const [cursorText, setCursorText] = useState('')

    return (
        <CursorContext.Provider value={{
            cursorVariant,
            setCursorVariant,
            cursorText,
            setCursorText
        }}>
            {children}
        </CursorContext.Provider>
    )
}