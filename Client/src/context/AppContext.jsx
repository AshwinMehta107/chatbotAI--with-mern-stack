import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from "react-router-dom";
import AppContext from './appContext'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')

const request = async (path, { token, ...options } = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok || !data.success) throw new Error(data.message || 'Request failed')
  return data
}

export const AppContextProvider = ({ children }) => {

    const navigate = useNavigate();

    const [user , setUser] = useState(null);
    const [chats , setChats] = useState([]);
    const [selectedChats , setSelectedChats] = useState(null);
    const [theme , setTheme] = useState(() => localStorage.getItem('theme') || "light");


    const fetchUserChats = useCallback(async (token = localStorage.getItem('token')) => {
        if (!token) return []
        const data = await request('/api/chat/get', { token })
        setChats(data.chats)
        setSelectedChats((current) => data.chats.find((chat) => chat._id === current?._id) || data.chats[0] || null)
        return data.chats
    }, [])

    const refreshUser = useCallback(async () => {
        const token = localStorage.getItem('token')
        if (!token) return null
        try {
            const data = await request('/api/user/data', { token })
            setUser(data.user)
            await fetchUserChats(token)
            return data.user
        } catch {
            localStorage.removeItem('token')
            setUser(null)
            setChats([])
            setSelectedChats(null)
            return null
        }
    }, [fetchUserChats])

    const createChat = useCallback(async () => {
        const data = await request('/api/chat/create', { method: 'POST', token: localStorage.getItem('token') })
        await fetchUserChats()
        return data.chat
    }, [fetchUserChats])

    const deleteChat = useCallback(async (chatId) => {
        await request('/api/chat/delete', { method: 'POST', token: localStorage.getItem('token'), body: JSON.stringify({ chatId }) })
        setChats((current) => current.filter((chat) => chat._id !== chatId))
        setSelectedChats((current) => current?._id === chatId ? null : current)
    }, [])

    const logout = useCallback(() => {
        localStorage.removeItem('token')
        setUser(null)
        setChats([])
        setSelectedChats(null)
        navigate('/')
    }, [navigate])

    useEffect(() => {
        if(theme === 'dark' ){
            document.documentElement.classList.add('dark');
        }else{
             document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme)
    },[theme])


    // Restoring a persisted login necessarily updates state after the initial render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { void refreshUser() }, [refreshUser])

    
    const value = {navigate,
    user,
    setUser,
    chats,
    setChats,
    selectedChats,
    setSelectedChats,
    theme,
    setTheme, request, API_URL, refreshUser, fetchUserChats, createChat, deleteChat, logout};

    return (
        <AppContext.Provider value = {value}>
            {children}
        </AppContext.Provider>
    )
}


