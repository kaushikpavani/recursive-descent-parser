// Application Logic

let currentGrammarKey = 'arithmetic';
let currentGrammar = GRAMMARS[currentGrammarKey];
let parser = null;
let autoStepInterval = null;

// DOM Elements
const grammarDropdown = document.getElementById('grammar-dropdown');
const grammarDisplay = document.getElementById('grammar-display');
const sentenceInput = document.getElementById('sentence-input');
const parseBtn = document.getElementById('parse-btn');
const resetBtn = document.getElementById('reset-btn');
const stepBtn = document.getElementById('step-btn');
const autoBtn = document.getElementById('auto-btn');
const pauseBtn = document.getElementById('pause-btn');
const speedSlider = document.getElementById('speed-slider');
const speedLabel = document.getElementById('speed-label');
const statusDisplay = document.getElementById('status');
const parseTreeContainer = document.getElementById('parse-tree');
const errorDisplay = document.getElementById('error-display');
const callStackContainer = document.getElementById('call-stack');
const currentRuleDisplay = document.getElementById('current-rule');
const inputDisplay = document.getElementById('input-display');
const tokenList = document.getElementById('token-list');

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    updateGrammarDisplay();
    updateExamplesInInput();
});

// Grammar Selection
grammarDropdown.addEventListener('change', (e) => {
    currentGrammarKey = e.target.value;
    currentGrammar = GRAMMARS[currentGrammarKey];
    updateGrammarDisplay();
    updateExamplesInInput();
    resetParsing();
});

function updateGrammarDisplay() {
    const display = getGrammarDisplay(currentGrammarKey);
    grammarDisplay.innerHTML = display
        .split('\n')
        .filter(line => line.trim())
        .map(line => {
            const [lhs, ...rest] = line.split(/\s+/);
            const rhs = rest.join(' ');
            return `<div class="grammar-rule">
                <span class="lhs">${lhs}</span>
                <span class="arrow">→</span>
                <span class="rhs">${rhs}</span>
            </div>`;
        })
        .join('');
}

function updateExamplesInInput() {
    const examples = currentGrammar.examples;
    if (examples.length > 0) {
        sentenceInput.placeholder = `Example: ${examples[0]}`;
        sentenceInput.value = examples[0];
    }
}

// Speed Control
speedSlider.addEventListener('input', (e) => {
    speedLabel.textContent = e.target.value + 'ms';
});

// Parsing Controls
parseBtn.addEventListener('click', () => {
    startParsing();
});

resetBtn.addEventListener('click', () => {
    resetParsing();
});

stepBtn.addEventListener('click', () => {
    advanceStep();
});

autoBtn.addEventListener('click', () => {
    startAutoStep();
});

pauseBtn.addEventListener('click', () => {
    stopAutoStep();
});

function startParsing() {
    const input = sentenceInput.value.trim();
    if (!input) {
        showError('Please enter an input sentence');
        return;
    }

    try {
        parser = new RecursiveDescentParser(currentGrammar);
        parser.parse(input);

        updateInputDisplay(input);
        showStatus('parsing', 'Parse complete! Click "Next Step" to review execution.');
        stepBtn.disabled = false;
        autoBtn.disabled = false;
        resetBtn.disabled = false;

        drawParseTree();
        displayCallStack(0);
        displayCurrentRule(0);

    } catch (error) {
        showError(error.message);
        parser = null;
        stepBtn.disabled = true;
        autoBtn.disabled = true;
    }
}

function advanceStep() {
    if (!parser) return;

    const nextStep = parser.nextStep();
    if (!nextStep) {
        // End of steps
        stepBtn.disabled = true;
        showStatus('success', 'Parse complete!');
        return;
    }

    const stepIndex = parser.currentStep;
    updateUIForStep(stepIndex);
}

function startAutoStep() {
    autoBtn.disabled = true;
    pauseBtn.style.display = 'inline-block';
    stepBtn.disabled = true;

    const speed = parseInt(speedSlider.value);
    autoStepInterval = setInterval(() => {
        if (!parser || parser.currentStep >= parser.executionSteps.length - 1) {
            stopAutoStep();
            return;
        }
        advanceStep();
    }, speed);
}

function stopAutoStep() {
    if (autoStepInterval) {
        clearInterval(autoStepInterval);
        autoStepInterval = null;
    }
    autoBtn.disabled = false;
    pauseBtn.style.display = 'none';
    stepBtn.disabled = false;
}

function resetParsing() {
    if (autoStepInterval) {
        stopAutoStep();
    }
    parser = null;
    parseTreeContainer.innerHTML = '<p style="color: var(--text-secondary);">Enter input and click "Parse" to begin</p>';
    callStackContainer.innerHTML = '';
    currentRuleDisplay.textContent = 'Ready to parse';
    statusDisplay.textContent = '';
    errorDisplay.style.display = 'none';
    stepBtn.disabled = true;
    autoBtn.disabled = true;
    tokenList.innerHTML = '';
    inputDisplay.textContent = '';
}

function updateUIForStep(stepIndex) {
    const step = parser.executionSteps[stepIndex];
    if (!step) return;

    // Update status
    let statusClass = 'parsing';
    let statusText = step.message;
    if (step.type === 'success') {
        statusClass = 'success';
    } else if (step.type === 'error' || step.type === 'fail') {
        statusClass = 'error';
    }

    showStatus(statusClass, `Step ${stepIndex + 1}/${parser.executionSteps.length}: ${statusText}`);

    // Update call stack
    displayCallStack(stepIndex);

    // Update current rule
    if (step.callStack.length > 0) {
        const currentCall = step.callStack[step.callStack.length - 1];
        currentRuleDisplay.textContent = currentCall.rule;
    }

    // Highlight active token
    highlightToken(step.position);
}

function updateInputDisplay(input) {
    inputDisplay.textContent = input;
    
    // Create token list
    try {
        const tokens = currentGrammar.lexer(input);
        tokenList.innerHTML = tokens
            .map((token, idx) => `<div class="token" data-idx="${idx}">${token.value}</div>`)
            .join('');
    } catch (e) {
        tokenList.innerHTML = '';
    }
}

function highlightToken(position) {
    document.querySelectorAll('.token').forEach((el, idx) => {
        if (idx === position) {
            el.classList.add('active');
        } else {
            el.classList.remove('active');
        }
    });
}

function displayCallStack(stepIndex) {
    const step = parser.executionSteps[stepIndex];
    if (!step) return;

    callStackContainer.innerHTML = step.callStack
        .map((call, idx) => {
            const isActive = idx === step.callStack.length - 1;
            return `<div class="call-stack-item ${isActive ? 'active' : ''}">
                <strong>${call.rule}</strong>
                <span class="call-stack-depth">pos: ${call.position}, depth: ${call.depth}</span>
            </div>`;
        })
        .join('');

    if (step.callStack.length === 0) {
        callStackContainer.innerHTML = '<p style="color: var(--text-secondary);">Stack is empty</p>';
    }
}

function displayCurrentRule(stepIndex) {
    const step = parser.executionSteps[stepIndex];
    if (!step || step.callStack.length === 0) {
        currentRuleDisplay.textContent = 'Ready to parse';
        return;
    }

    const currentCall = step.callStack[step.callStack.length - 1];
    currentRuleDisplay.textContent = currentCall.rule;
}

function showStatus(className, message) {
    statusDisplay.className = `status-display ${className}`;
    statusDisplay.textContent = message;
}

function showError(message) {
    errorDisplay.textContent = `❌ ${message}`;
    errorDisplay.style.display = 'block';
    showStatus('error', message);
}

function drawParseTree() {
    if (!parser || !parser.parseTree) {
        parseTreeContainer.innerHTML = '<p style="color: var(--text-secondary);">No parse tree available</p>';
        return;
    }

    const data = parser.getParseTreeData();
    parseTreeContainer.innerHTML = '';

    // D3 Tree Layout
    const width = parseTreeContainer.clientWidth;
    const height = Math.max(400, data.children ? data.children.length * 80 : 100);

    const margin = { top: 20, right: 20, bottom: 20, left: 20 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3.select('#parse-tree')
        .append('svg')
        .attr('width', width)
        .attr('height', height)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Tree layout
    const treeLayout = d3.tree().size([innerWidth, innerHeight]);
    const hierarchy = d3.hierarchy(data);
    const treeData = treeLayout(hierarchy);

    // Draw links
    svg.selectAll('.tree-link')
        .data(treeData.links())
        .enter()
        .append('line')
        .attr('class', 'tree-link')
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);

    // Draw nodes
    const nodes = svg.selectAll('.tree-node')
        .data(treeData.descendants())
        .enter();

    nodes.append('circle')
        .attr('class', d => `tree-node ${d.data.isTerminal ? 'terminal' : 'non-terminal'}`)
        .attr('cx', d => d.x)
        .attr('cy', d => d.y)
        .attr('r', 20);

    nodes.append('text')
        .attr('class', 'tree-text')
        .attr('x', d => d.x)
        .attr('y', d => d.y)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .text(d => d.data.name)
        .style('font-size', '0.8rem');
}
