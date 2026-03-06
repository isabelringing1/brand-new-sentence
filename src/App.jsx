import { useState, useEffect } from 'react'
import { isCompleteSentence } from './sentence'
import './App.css'
import scrabble from '/scrabble.txt'

const STORAGE_KEY_WORDS = 'brandNewSentence_words'
const STORAGE_KEY_SENTENCES = 'brandNewSentence_sentences'

function loadFromStorage(key) {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : {}
  } catch {
    return {}
  }
}

function saveToStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

function classifyInput(input) {
  const words = input.trim().split(/\s+/)
  return words.length === 1 ? 'word' : 'sentence'
}


function App() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)
  const [foundWords, setFoundWords] = useState(() => loadFromStorage(STORAGE_KEY_WORDS))
  const [foundSentences, setFoundSentences] = useState(() => loadFromStorage(STORAGE_KEY_SENTENCES))
  const [showHint, setShowHint] = useState(false)
  const [dictionary, setDictionary] = useState({})
  
  useEffect(() => {
    readDataAsync()
  }, [])
  useEffect(() => {
    saveToStorage(STORAGE_KEY_WORDS, foundWords)
  }, [foundWords])

  useEffect(() => {
    saveToStorage(STORAGE_KEY_SENTENCES, foundSentences)
  }, [foundSentences])

  const trimmed = input.trim()
  const canSearch = trimmed.length > 0
  const isSentence = canSearch && classifyInput(trimmed) === 'sentence'
  const hasPunctuation = /[.!?;:,]/.test(trimmed)

  const readDataAsync = async () => {
    try {
      const wordsResponse = await fetch(scrabble);
      const wordsText = await wordsResponse.text();
      var words = wordsText.split("\n");
      var newAllPossibleWords = {};
      words.forEach((word) => {
        newAllPossibleWords[word] = true;
      });
      setDictionary(newAllPossibleWords);
      console.log("dictionary loaded")
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  function checkIfValid(isWord, input) {
    console.log(isWord, input)
    if (isWord){
      return isInDictionary(input)
    }
    else{
      return isCompleteSentence(input)
    }
  }
  
  function checkIfFound(isWord, input) {
    // TODO: Replace with real lookup logic (e.g., API call or database check)
    return Math.random() < 0.5
  }
  
  
  function isInDictionary(word) {
    return dictionary[word.toUpperCase()] !== undefined;
  }

  function handleSearch() {
    if (!canSearch) return
    setShowHint(isSentence && !hasPunctuation)

    const type = classifyInput(trimmed)
    const label = type === 'word' ? 'word' : 'sentence'
    const isValid = checkIfValid(type === 'word', trimmed)
    const isNew = isValid && checkIfFound(type === 'word', trimmed)

    if (isValid && isNew) {
      const entry = { discoveredAt: new Date().toISOString(), searchCount: 1 }
      if (type === 'word') {
        setFoundWords(prev => ({ ...prev, [trimmed.toLowerCase()]: entry }))
      } else {
        setFoundSentences(prev => ({ ...prev, [trimmed.toLowerCase()]: entry }))
      }
      setResult({ found: true, label, valid: true, text: trimmed })
    } else {
      // TODO: Replace with real date and search count from backend
      const fakeDate = new Date().toLocaleDateString()
      const fakeSearchCount = Math.floor(Math.random() * 500) + 1
      setResult({
        text: trimmed,
        found: false,
        label,
        date: fakeDate,
        searchCount: fakeSearchCount,
        valid: isValid
      })
    }

    setInput('')
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <div className="app">
      <h1 className="title">Brand New Sentence</h1>
      <div className="search-form">
        <input
          className="search-input"
          type="text"
          placeholder="enter a word or sentence"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
        />
        <button
          className="search-button"
          disabled={!canSearch}
          onClick={handleSearch}
        >
          Search
        </button>
      </div>
      {/*<div className="hint" style={{ opacity: showHint ? 1 : 0 }}>hint: use punctuation for sentences</div>*/}
     
      <div className="result-container">
        {result && result.valid && (
          <div className={`result ${result.found ? 'result-found' : 'result-not-found'}`}>
            {result.found
              ? `You found a brand new ${result.label}!`
              : `${result.label} was already discovered at ${result.date}, searched ${result.searchCount} times`}
          </div>
        )}
        {result && !result.valid && (
          <div className="result result-not-valid">
            {`"${result.text}" is not a valid ${result.label}`}
          </div>
        )}
      </div>
      <div className="found-tracker">
        <div className="found-column">
          <h2 className="found-column-title">Found Words  <span className="found-count">({Object.keys(foundWords).length})</span></h2>
          <ul className="found-list">
            {Object.entries(foundWords)
              .sort(([, a], [, b]) => b.discoveredAt.localeCompare(a.discoveredAt))
              .map(([word]) => (
              <li key={word} className="found-item">{word}</li>
            ))}
          </ul>
        </div>
        <div className="found-column">
          <h2 className="found-column-title">Found Sentences <span className="found-count">({Object.keys(foundSentences).length})</span></h2>
          <ul className="found-list">
            {Object.keys(foundSentences).map(sentence => (
              <li key={sentence} className="found-item">{sentence}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default App
