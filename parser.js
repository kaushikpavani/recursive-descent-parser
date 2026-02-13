// Recursive Descent Parser Implementation

class RecursiveDescentParser {
    constructor(grammar) {
        this.grammar = grammar;
        this.tokens = [];
        this.position = 0;
        this.callStack = [];
        this.parseTree = null;
        this.executionSteps = [];
        this.currentStep = 0;
        this.maxDepth = 50;
        this.depthCounter = 0;
    }

    parse(input) {
        try {
            // Tokenize input
            this.tokens = this.grammar.lexer(input);
            this.position = 0;
            this.callStack = [];
            this.executionSteps = [];
            this.currentStep = 0;
            this.depthCounter = 0;

            // Record initial state
            this.recordStep('init', `Starting parse with ${this.tokens.length} tokens`);

            // Start parsing from start symbol (first rule key)
            const startSymbol = Object.keys(this.grammar.rules)[0];
            this.parseTree = this.parseRule(startSymbol);

            // Check if we consumed all tokens
            if (this.position < this.tokens.length) {
                throw new Error(`Unexpected tokens at position ${this.position}: ${this.tokens[this.position].value}`);
            }

            this.recordStep('success', 'Parse successful!');
            return this.parseTree;
        } catch (error) {
            this.recordStep('error', `Parse error: ${error.message}`);
            throw error;
        }
    }

    parseRule(ruleName, depth = 0) {
        if (depth > this.maxDepth) {
            throw new Error(`Maximum recursion depth exceeded (likely infinite loop)`);
        }

        this.depthCounter++;
        const callId = this.depthCounter;
        const indent = '  '.repeat(depth);

        // Record call stack entry
        this.callStack.push({
            rule: ruleName,
            position: this.position,
            depth: depth,
            callId: callId
        });

        this.recordStep('enter', `${indent}→ ${ruleName} (pos: ${this.position})`);

        const node = {
            type: 'rule',
            name: ruleName,
            children: [],
            startPos: this.position,
            endPos: null
        };

        try {
            const ruleAlternatives = this.grammar.rules[ruleName];
            
            if (!ruleAlternatives) {
                throw new Error(`Unknown rule: ${ruleName}`);
            }

            // Try each alternative until one succeeds
            for (let altIdx = 0; altIdx < ruleAlternatives.length; altIdx++) {
                const alternative = ruleAlternatives[altIdx];
                const savedPos = this.position;
                const savedStackLen = this.callStack.length;

                try {
                    // Try to match this alternative
                    const children = [];
                    
                    for (const symbol of alternative) {
                        if (symbol === 'ε') {
                            // Epsilon (empty) - just skip
                            continue;
                        } else if (this.grammar.rules[symbol]) {
                            // Non-terminal: recursive call
                            const child = this.parseRule(symbol, depth + 1);
                            children.push(child);
                        } else if (this.grammar.terminals.includes(symbol)) {
                            // Terminal: match token
                            if (this.position >= this.tokens.length) {
                                throw new Error(`Expected '${symbol}' but reached end of input`);
                            }

                            const token = this.tokens[this.position];
                            if (token.type !== symbol) {
                                throw new Error(`Expected '${symbol}' but got '${token.value}'`);
                            }

                            // Create terminal node
                            const termNode = {
                                type: 'terminal',
                                name: symbol,
                                value: token.value,
                                position: this.position
                            };
                            children.push(termNode);
                            this.position++;
                            this.recordStep('match', `${indent}  ✓ Matched '${token.value}'`);
                        }
                    }

                    // This alternative matched!
                    node.children = children;
                    node.endPos = this.position;
                    this.recordStep('success_alt', `${indent}✓ ${ruleName} succeeded (alt ${altIdx})`);
                    this.callStack.pop();
                    return node;

                } catch (e) {
                    // This alternative failed, backtrack
                    this.position = savedPos;
                    this.callStack.splice(savedStackLen);
                    
                    if (altIdx < ruleAlternatives.length - 1) {
                        this.recordStep('backtrack', `${indent}  ⟲ Try next alternative...`);
                    }
                }
            }

            // No alternative matched
            throw new Error(`No matching alternative for rule '${ruleName}' at position ${this.position}`);

        } catch (error) {
            this.callStack.pop();
            this.recordStep('fail', `${indent}✗ ${ruleName} failed: ${error.message}`);
            throw error;
        }
    }

    recordStep(type, message) {
        this.executionSteps.push({
            type: type,
            message: message,
            position: this.position,
            callStackSize: this.callStack.length,
            callStack: [...this.callStack]
        });
    }

    getExecutionSteps() {
        return this.executionSteps;
    }

    getCurrentStep() {
        return this.executionSteps[this.currentStep] || null;
    }

    nextStep() {
        if (this.currentStep < this.executionSteps.length - 1) {
            this.currentStep++;
            return this.executionSteps[this.currentStep];
        }
        return null;
    }

    reset() {
        this.currentStep = 0;
    }

    getParseTreeData() {
        if (!this.parseTree) return null;
        return this.treeToD3Format(this.parseTree);
    }

    treeToD3Format(node, parent = null) {
        const d3Node = {
            name: node.type === 'rule' ? node.name : node.value,
            isTerminal: node.type === 'terminal',
            children: []
        };

        if (node.children) {
            d3Node.children = node.children.map(child => this.treeToD3Format(child, d3Node));
        }

        return d3Node;
    }
}
