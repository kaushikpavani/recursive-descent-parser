// Grammar definitions for the parser explorer

const GRAMMARS = {
    'arithmetic': {
        name: 'Arithmetic Expressions',
        description: 'Simple arithmetic with +, -, *, /',
        rules: {
            'E': [['T', 'E\'']],
            'E\'': [
                ['+', 'T', 'E\''],
                ['-', 'T', 'E\''],
                ['ε']
            ],
            'T': [['F', 'T\'']],
            'T\'': [
                ['*', 'F', 'T\''],
                ['/', 'F', 'T\''],
                ['ε']
            ],
            'F': [
                ['(', 'E', ')'],
                ['num']
            ]
        },
        terminals: ['num', '+', '-', '*', '/', '(', ')'],
        examples: ['3 + 4', '3 + 4 * 5', '( 2 + 3 ) * 4'],
        lexer: function(input) {
            // Tokenize arithmetic expression
            const tokens = [];
            let i = 0;
            while (i < input.length) {
                if (/\s/.test(input[i])) {
                    i++;
                } else if (/[0-9]/.test(input[i])) {
                    let num = '';
                    while (i < input.length && /[0-9]/.test(input[i])) {
                        num += input[i];
                        i++;
                    }
                    tokens.push({type: 'num', value: num});
                } else if (/[+\-*/()]/.test(input[i])) {
                    tokens.push({type: input[i], value: input[i]});
                    i++;
                } else {
                    throw new Error(`Invalid character: ${input[i]}`);
                }
            }
            return tokens;
        }
    },

    'simple-english': {
        name: 'Simple English Sentences',
        description: 'Basic English grammar for simple sentences',
        rules: {
            'S': [['NP', 'VP']],
            'NP': [
                ['DET', 'N'],
                ['DET', 'ADJ', 'N'],
                ['DET', 'ADJ', 'ADJ', 'N']
            ],
            'VP': [
                ['V', 'NP'],
                ['V']
            ],
            'DET': [['the'], ['a']],
            'ADJ': [['quick'], ['brown'], ['lazy'], ['red']],
            'N': [['fox'], ['dog'], ['cat'], ['mouse']],
            'V': [['jumps'], ['chases'], ['sees'], ['eats']]
        },
        terminals: ['the', 'a', 'quick', 'brown', 'lazy', 'red', 'fox', 'dog', 'cat', 'mouse', 'jumps', 'chases', 'sees', 'eats'],
        examples: ['the quick fox jumps', 'a brown dog chases the fox', 'the lazy cat sleeps'],
        lexer: function(input) {
            const words = input.toLowerCase().split(/\s+/);
            return words.map(word => ({
                type: word,
                value: word
            }));
        }
    },

    'json': {
        name: 'JSON Values',
        description: 'Simplified JSON grammar',
        rules: {
            'Value': [
                ['Object'],
                ['Array'],
                ['String'],
                ['Number'],
                ['true'],
                ['false'],
                ['null']
            ],
            'Object': [
                ['{', '}'],
                ['{', 'Pair', 'Pairs', '}']
            ],
            'Pairs': [
                [',', 'Pair', 'Pairs'],
                ['ε']
            ],
            'Pair': [['String', ':', 'Value']],
            'Array': [
                ['[', ']'],
                ['[', 'Value', 'Values', ']']
            ],
            'Values': [
                [',', 'Value', 'Values'],
                ['ε']
            ],
            'String': [['string']],
            'Number': [['number']]
        },
        terminals: ['string', 'number', 'true', 'false', 'null', '{', '}', '[', ']', ':', ','],
        examples: ['true', 'null', '[ number , number ]', '{ "key" : number }'],
        lexer: function(input) {
            const tokens = [];
            let i = 0;
            while (i < input.length) {
                if (/\s/.test(input[i])) {
                    i++;
                } else if (input[i] === '"') {
                    // String literal
                    i++;
                    let str = '';
                    while (i < input.length && input[i] !== '"') {
                        str += input[i];
                        i++;
                    }
                    i++; // closing quote
                    tokens.push({type: 'string', value: `"${str}"`});
                } else if (/[0-9-]/.test(input[i])) {
                    // Number
                    let num = '';
                    while (i < input.length && /[0-9.-]/.test(input[i])) {
                        num += input[i];
                        i++;
                    }
                    tokens.push({type: 'number', value: num});
                } else if (/[{}\[\]:,]/.test(input[i])) {
                    tokens.push({type: input[i], value: input[i]});
                    i++;
                } else if (input.substr(i, 4) === 'true') {
                    tokens.push({type: 'true', value: 'true'});
                    i += 4;
                } else if (input.substr(i, 5) === 'false') {
                    tokens.push({type: 'false', value: 'false'});
                    i += 5;
                } else if (input.substr(i, 4) === 'null') {
                    tokens.push({type: 'null', value: 'null'});
                    i += 4;
                } else {
                    throw new Error(`Invalid character: ${input[i]}`);
                }
            }
            return tokens;
        }
    }
};

// Get formatted grammar display text
function getGrammarDisplay(grammarKey) {
    const grammar = GRAMMARS[grammarKey];
    let display = '';
    
    for (const [lhs, rhsList] of Object.entries(grammar.rules)) {
        rhsList.forEach((rhs, idx) => {
            const arrow = idx === 0 ? ' → ' : ' | ';
            display += `${lhs}${arrow}${rhs.join(' ')}\n`;
        });
    }
    
    return display;
}
