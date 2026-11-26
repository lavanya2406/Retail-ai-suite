import React, { useState, useEffect, useRef } from 'react'
import { Search, ChevronDown, Loader2 } from 'lucide-react'
import { th } from '../theme'

function SearchableSelect({ 
  placeholder = 'Search...', 
  url = '/api/products', 
  value, 
  onChange,
  displayField = 'name',
  iconField = 'image' // image icon (like 🥬, 📱)
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [options, setOptions] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  
  const containerRef = useRef(null)
  const inputRef = useRef(null)

  // Fetch options from server (debounced)
  const fetchOptions = async (query = '') => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const targetUrl = `${url}?q=${encodeURIComponent(query)}&limit=15`
      const res = await fetch(targetUrl, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (res.ok) {
        const data = await res.json()
        setOptions(data)
        
        // If query is empty and we have a pre-selected value, find it
        if (!query && value && !selectedItem) {
          const match = data.find(item => item.id === parseInt(value))
          if (match) setSelectedItem(match)
        }
      }
    } catch (e) {
      console.error('Failed to fetch options in SearchableSelect', e)
    } finally {
      setLoading(false)
    }
  }

  // Initial load
  useEffect(() => {
    if (value) {
      // Resolve initial selected item details by querying its ID
      const resolveInitial = async () => {
        try {
          const token = localStorage.getItem('token')
          const res = await fetch(`${url}?q=${value}&limit=1`, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
          if (res.ok) {
            const data = await res.json()
            if (data && data.length > 0) {
              setSelectedItem(data[0])
            }
          }
        } catch (e) {
          console.error('Failed to resolve initial selected item by ID', e)
        }
      }
      resolveInitial()
    }
    fetchOptions('')
  }, [url])

  // Track value changes externally
  useEffect(() => {
    if (value) {
      const match = options.find(item => item.id === parseInt(value))
      if (match) {
        setSelectedItem(match)
      } else {
        const resolveItem = async () => {
          try {
            const token = localStorage.getItem('token')
            const res = await fetch(`${url}?q=${value}&limit=1`, {
              headers: { 'Authorization': `Bearer ${token}` }
            })
            if (res.ok) {
              const data = await res.json()
              if (data && data.length > 0) {
                setSelectedItem(data[0])
              }
            }
          } catch (e) {
            console.error('Failed to resolve selected item by ID', e)
          }
        }
        resolveItem()
      }
    } else {
      setSelectedItem(null)
    }
  }, [value])

  // Debounced input search
  useEffect(() => {
    if (!isOpen) return
    const delayDebounce = setTimeout(() => {
      fetchOptions(searchTerm)
    }, 250) // 250ms debounce window

    return () => clearTimeout(delayDebounce)
  }, [searchTerm, isOpen])

  // Click outside listener to close popover
  useEffect(() => {
    const clickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', clickOutside)
    return () => document.removeEventListener('mousedown', clickOutside)
  }, [])

  const handleSelect = (item) => {
    setSelectedItem(item)
    onChange(item.id)
    setIsOpen(false)
    setSearchTerm('')
    setHighlightedIndex(-1)
  }

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true)
        fetchOptions(searchTerm)
      }
      return
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setHighlightedIndex(prev => (prev + 1) % options.length)
        break
      case 'ArrowUp':
        e.preventDefault()
        setHighlightedIndex(prev => (prev - 1 + options.length) % options.length)
        break
      case 'Enter':
        e.preventDefault()
        if (highlightedIndex >= 0 && highlightedIndex < options.length) {
          handleSelect(options[highlightedIndex])
        } else if (options.length > 0) {
          handleSelect(options[0])
        }
        break
      case 'Escape':
        setIsOpen(false)
        setHighlightedIndex(-1)
        break
      default:
        break
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Target display selector input trigger */}
      <div 
        onClick={() => {
          setIsOpen(!isOpen)
          if (!isOpen && inputRef.current) {
            setTimeout(() => inputRef.current.focus(), 50)
          }
        }}
        className={`w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-700 dark:text-slate-350 focus-within:border-purple-500 font-semibold cursor-pointer flex items-center justify-between transition-all select-none hover:border-slate-300 dark:hover:border-slate-700`}
      >
        <div className="flex items-center gap-2 truncate">
          {selectedItem && selectedItem[iconField] && (
            <span className="text-base shrink-0">{selectedItem[iconField]}</span>
          )}
          <span className="truncate">
            {selectedItem ? selectedItem[displayField] : placeholder}
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-300 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {/* Floating glassmorphic list dropdown */}
      {isOpen && (
        <div className="absolute left-0 mt-2 w-full glass-panel border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-2xl z-50 overflow-hidden animate-slide-up">
          {/* Search bar inside dropdown */}
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 bg-slate-50/50 dark:bg-dark-950/50">
            <Search className="w-4 h-4 text-slate-500 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={searchTerm}
              onKeyDown={handleKeyDown}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search catalog by keyword..."
              className="w-full bg-transparent border-none text-xs text-slate-800 dark:text-white focus:outline-none placeholder:text-slate-500"
            />
            {loading && <Loader2 className="w-3.5 h-3.5 text-purple-400 animate-spin shrink-0" />}
          </div>

          {/* Options list */}
          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
            {options.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500 font-semibold uppercase">
                No matching results found
              </div>
            ) : (
              options.map((item, idx) => {
                const isSelected = selectedItem && selectedItem.id === item.id
                const isHighlighted = idx === highlightedIndex
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors text-xs font-semibold ${
                      isSelected 
                        ? 'bg-purple-500/10 text-purple-500 dark:text-purple-400 border-l-4 border-purple-500' 
                        : isHighlighted
                        ? 'bg-slate-100 dark:bg-dark-800/80 text-slate-900 dark:text-white'
                        : 'text-slate-650 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-dark-800/30 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {item[iconField] && (
                      <span className="text-base shrink-0" title={item.category || ''}>{item[iconField]}</span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-extrabold">{item[displayField]}</p>
                      {item.email && <p className="text-[10px] text-slate-500 font-medium truncate">{item.email}</p>}
                      {item.category && !item.email && (
                        <p className="text-[9px] text-purple-400/90 font-bold uppercase tracking-wider">{item.category}</p>
                      )}
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default SearchableSelect
