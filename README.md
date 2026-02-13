# Recursive Descent Parser Explorer

An interactive visual tool for understanding **recursive descent parsing** — a fundamental technique in compiler design and natural language processing.

## What Is Recursive Descent Parsing?

Recursive descent parsing is a top-down parsing technique where:
1. Each grammar rule becomes a function
2. Functions call each other recursively to parse nested structures
3. The parser builds a syntax tree by matching tokens to grammar rules

This is how many compilers, interpreters, and language models understand code and text structure.

## Features

✨ **Interactive Visualization**
- Watch the parse tree grow step-by-step
- See the recursive call stack in real-time
- Highlight tokens as they're matched
- Visual grammar rules that light up

🎛️ **Multiple Grammars**
- **Arithmetic Expressions**: `3 + 4 * 5`
- **Simple English**: `the quick fox jumps`
- **JSON Values**: `{key: value}`

⏯️ **Execution Control**
- Step through parsing one rule at a time
- Auto-step with adjustable speed
- Review execution history
- Reset and try new inputs

📊 **Real-Time Feedback**
- Call stack showing recursion depth
- Current rule highlight
- Error messages with helpful context
- Token position tracking

## How to Use

1. **Open** `index.html` in your browser
2. **Select** a grammar from the dropdown
3. **Enter** an input sentence or expression
4. **Click** "Parse" to start
5. **Step Through** the execution or click "Auto-Step" to watch it unfold
6. **Watch** the parse tree build and the call stack change

### Example Walkthrough: Arithmetic

```
Grammar:
E  → T E'
E' → + T E' | - T E' | ε
T  → F T'
T' → * F T' | / F T' | ε
F  → ( E ) | num

Input: 3 + 4 * 5

Steps:
1. Parse E → tries T E'
2. Parse T → tries F T'
3. Parse F → matches "3" (terminal)
4. Return to T': tries * → fails, returns
5. Return to E': tries + → matches "+", continues...
6. Eventually builds: E(T(F(3)), +, T(F(4), *, F(5)))
```

## Real-World Applications

- **Compilers**: Parsing C, Python, Java, etc.
- **Interpreters**: Executing language code
- **HTML/XML Parsing**: DOM tree construction
- **Language Models**: Understanding sentence structure
- **Configuration Parsers**: YAML, TOML, JSON parsing

## Technical Details

- **No Build Tools**: Pure HTML, CSS, and JavaScript
- **D3.js**: Tree visualization library
- **No External Grammar Format**: Grammars defined as JavaScript objects

## Grammar Format

Each grammar includes:
- **rules**: Mapping of non-terminals to production alternatives
- **terminals**: List of valid terminal symbols
- **lexer**: Function to tokenize input
- **examples**: Sample inputs to try

### Adding Your Own Grammar

Edit `grammars.js` and add to the `GRAMMARS` object:

```javascript
GRAMMARS['my-grammar'] = {
    name: 'My Grammar',
    rules: {
        'S': [['NP', 'VP']],
        'NP': [['DET', 'N']],
        'VP': [['V', 'NP']],
        'DET': [['the'], ['a']],
        'N': [['dog'], ['cat']],
        'V': [['chases'], ['sees']]
    },
    terminals: ['the', 'a', 'dog', 'cat', 'chases', 'sees'],
    examples: ['the dog chases the cat'],
    lexer: function(input) {
        return input.split(/\s+/).map(word => ({
            type: word,
            value: word
        }));
    }
};
```

## Understanding the Visualization

### Parse Tree
- **Blue nodes**: Non-terminals (grammar rules)
- **Orange nodes**: Terminals (actual tokens)
- **Edges**: Show rule dependencies

### Call Stack
- Shows active recursive function calls
- Depth indicates nesting level
- Highlighted entry is current rule

### Status
- Parsing progress and current step
- Errors with helpful messages
- Success confirmation

## Performance Notes

- Max recursion depth: 50 (prevents infinite loops)
- Works best with grammars 10-20 rules
- No performance issues up to ~100 tokens

## Learning Resources

- **[Recursive Descent Parsing](https://en.wikipedia.org/wiki/Recursive_descent_parser)** — Wikipedia
- **[Parsing Techniques](https://en.wikipedia.org/wiki/Parsing)** — Overview of parsing methods
- **[Compiler Design](https://www.geeksforgeeks.org/recursive-descent-parser/)** — GeeksforGeeks tutorial

## Future Enhancements

- [ ] Edit grammars in the UI
- [ ] Export parse tree as image
- [ ] Side-by-side comparison of different grammars
- [ ] Ambiguity detection and resolution strategies
- [ ] Performance profiling (time per rule)

## License

Open source. Feel free to use, modify, and share.

---

Built to make parsing intuitive. Click, learn, understand. 🚀
