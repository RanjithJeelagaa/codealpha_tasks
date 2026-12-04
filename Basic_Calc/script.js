/**
 * Modern Glassmorphism Calculator
 * Implements high-precision arithmetic, edge case protections,
 * active operator highlighting, and seamless keyboard navigation.
 */

class Calculator {
  /**
   * @param {HTMLElement} previousOperandElement
   * @param {HTMLElement} currentOperandElement
   */
  constructor(previousOperandElement, currentOperandElement) {
    this.previousOperandElement = previousOperandElement;
    this.currentOperandElement = currentOperandElement;
    this.operatorButtons = document.querySelectorAll('.btn-operator');
    this.allClear();
  }

  /**
   * Resets all calculation state to initial values.
   */
  allClear() {
    this.currentOperand = '0';
    this.previousOperand = '';
    this.operation = undefined;
    this.shouldResetScreen = false;
    this.isError = false;
    this.clearOperatorHighlights();
  }

  /**
   * Removes the single last entered character.
   */
  delete() {
    if (this.isError) {
      this.allClear();
      return;
    }

    if (this.shouldResetScreen) return;

    if (this.currentOperand.length <= 1 || (this.currentOperand.length === 2 && this.currentOperand.startsWith('-'))) {
      this.currentOperand = '0';
    } else {
      this.currentOperand = this.currentOperand.slice(0, -1);
    }
  }

  /**
   * Appends a number or decimal point to the current operand.
   * @param {string} number 
   */
  appendNumber(number) {
    if (this.isError) this.allClear();

    // Reset current operand if starting a fresh number after an operator or '='
    if (this.shouldResetScreen) {
      this.currentOperand = '';
      this.shouldResetScreen = false;
    }

    // Prevent duplicate decimal points
    if (number === '.' && this.currentOperand.includes('.')) return;

    // Handle initial leading zero
    if (this.currentOperand === '0' && number !== '.') {
      this.currentOperand = number;
      return;
    }

    // Limit maximum input length to prevent display overflow
    if (this.currentOperand.length >= 15) return;

    this.currentOperand += number;
  }

  /**
   * Toggles the sign of the current operand (±).
   */
  toggleSign() {
    if (this.isError || this.currentOperand === '0') return;

    if (this.currentOperand.startsWith('-')) {
      this.currentOperand = this.currentOperand.substring(1);
    } else {
      this.currentOperand = '-' + this.currentOperand;
    }
  }

  /**
   * Computes percentage of current input (e.g. 50% = 0.5).
   */
  applyPercent() {
    if (this.isError) return;

    const current = parseFloat(this.currentOperand);
    if (isNaN(current)) return;

    // Fix precision issues when dividing by 100
    const result = current / 100;
    this.currentOperand = this.formatFloatResult(result);
    this.shouldResetScreen = true;
  }

  /**
   * Selects an arithmetic operator (+, −, ×, ÷).
   * Handles consecutive operator presses and chaining.
   * @param {string} operation 
   */
  chooseOperation(operation) {
    if (this.isError) this.allClear();

    // If consecutive operator is pressed without entering a new number, simply change the operator
    if (this.currentOperand === '' || this.shouldResetScreen) {
      if (this.previousOperand !== '') {
        this.operation = operation;
        this.highlightActiveOperator(operation);
      }
      return;
    }

    // If both operands are present, compute the intermediate result first
    if (this.previousOperand !== '') {
      this.compute();
      if (this.isError) return;
    }

    this.operation = operation;
    this.previousOperand = this.currentOperand;
    this.shouldResetScreen = true;
    this.highlightActiveOperator(operation);
  }

  /**
   * Performs the calculation based on previousOperand, currentOperand, and operation.
   */
  compute() {
    let computation;
    const prev = parseFloat(this.previousOperand);
    const current = parseFloat(this.currentOperand);

    // If either value is missing, return
    if (isNaN(prev) || isNaN(current)) return;

    switch (this.operation) {
      case '+':
        computation = prev + current;
        break;
      case '−':
      case '-':
        computation = prev - current;
        break;
      case '×':
      case '*':
        computation = prev * current;
        break;
      case '÷':
      case '/':
        // Handle division by zero edge case
        if (current === 0) {
          this.triggerError('Cannot divide by zero');
          return;
        }
        computation = prev / current;
        break;
      default:
        return;
    }

    // Handle floating-point imprecision (e.g., 0.1 + 0.2 = 0.3)
    this.currentOperand = this.formatFloatResult(computation);
    this.operation = undefined;
    this.previousOperand = '';
    this.shouldResetScreen = true;
    this.clearOperatorHighlights();
  }

  /**
   * Cleans floating point precision issues using toPrecision.
   * @param {number} num 
   * @returns {string}
   */
  formatFloatResult(num) {
    if (isNaN(num)) return 'Error';
    if (!isFinite(num)) return 'Overflow';

    // Round to 12 digits of precision to eliminate IEEE 754 floating point artifacts
    const rounded = parseFloat(num.toPrecision(12));
    return rounded.toString();
  }

  /**
   * Enters the error state.
   * @param {string} message 
   */
  triggerError(message) {
    this.currentOperand = message;
    this.previousOperand = '';
    this.operation = undefined;
    this.isError = true;
    this.shouldResetScreen = true;
    this.clearOperatorHighlights();
  }

  /**
   * Adds comma separators to integer parts while preserving typing states.
   * @param {string} numberString 
   * @returns {string}
   */
  getDisplayNumber(numberString) {
    if (this.isError) return numberString;

    const stringNumber = numberString.toString();
    const integerDigits = parseFloat(stringNumber.split('.')[0]);
    const decimalDigits = stringNumber.split('.')[1];

    let integerDisplay;
    if (isNaN(integerDigits)) {
      integerDisplay = stringNumber.startsWith('-') ? '-' : '';
    } else {
      integerDisplay = integerDigits.toLocaleString('en-US', {
        maximumFractionDigits: 0
      });
    }

    if (decimalDigits != null) {
      return `${integerDisplay}.${decimalDigits}`;
    } else {
      return integerDisplay;
    }
  }

  /**
   * Highlights the selected operator button.
   * @param {string} opSymbol 
   */
  highlightActiveOperator(opSymbol) {
    this.clearOperatorHighlights();
    this.operatorButtons.forEach(btn => {
      const val = btn.getAttribute('data-value');
      if (val === opSymbol || (opSymbol === '*' && val === '×') || (opSymbol === '/' && val === '÷') || (opSymbol === '-' && val === '−')) {
        btn.classList.add('active-operator');
      }
    });
  }

  /**
   * Removes visual highlights from all operator buttons.
   */
  clearOperatorHighlights() {
    this.operatorButtons.forEach(btn => btn.classList.remove('active-operator'));
  }

  /**
   * Updates the UI elements with current numbers and formatting.
   */
  updateDisplay() {
    this.currentOperandElement.innerText = this.getDisplayNumber(this.currentOperand);

    // Apply error style class if in error mode
    if (this.isError) {
      this.currentOperandElement.classList.add('error-state');
    } else {
      this.currentOperandElement.classList.remove('error-state');
    }

    if (this.operation != null) {
      this.previousOperandElement.innerText = `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
    } else {
      this.previousOperandElement.innerText = '';
    }
  }
}

/* ==========================================================================
   Initialization and Event Listeners
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const previousOperandElement = document.getElementById('previous-operand');
  const currentOperandElement = document.getElementById('current-operand');
  const calculator = new Calculator(previousOperandElement, currentOperandElement);

  // Keypad click delegate
  const keypad = document.querySelector('.keypad-grid');

  keypad.addEventListener('click', (e) => {
    const target = e.target.closest('button');
    if (!target) return;

    const { action, value } = target.dataset;

    switch (action) {
      case 'number':
        calculator.appendNumber(value);
        break;
      case 'decimal':
        calculator.appendNumber('.');
        break;
      case 'operator':
        calculator.chooseOperation(value);
        break;
      case 'calculate':
        calculator.compute();
        break;
      case 'all-clear':
        calculator.allClear();
        break;
      case 'delete':
        calculator.delete();
        break;
      case 'negate':
        calculator.toggleSign();
        break;
      case 'percent':
        calculator.applyPercent();
        break;
    }

    calculator.updateDisplay();
  });

  /* ==========================================================================
     Keyboard Support with Visual Button Animations
     ========================================================================== */
  window.addEventListener('keydown', (e) => {
    // Avoid interfering with browser shortcuts like Ctrl+R, F12, etc.
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    let key = e.key;
    let buttonToAnimate = null;

    if (!isNaN(key) && key !== ' ') {
      // Numbers 0-9
      calculator.appendNumber(key);
      buttonToAnimate = document.querySelector(`button[data-key="${key}"]`);
    } else if (key === '.' || key === ',') {
      // Decimal point
      calculator.appendNumber('.');
      buttonToAnimate = document.querySelector('button[data-action="decimal"]');
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
      // Arithmetic operators
      e.preventDefault();
      const operatorMap = { '+': '+', '-': '−', '*': '×', '/': '÷' };
      calculator.chooseOperation(operatorMap[key]);
      buttonToAnimate = document.querySelector(`button[data-key="${key}"]`);
    } else if (key === 'Enter' || key === '=') {
      // Equals
      e.preventDefault();
      calculator.compute();
      buttonToAnimate = document.querySelector('button[data-action="calculate"]');
    } else if (key === 'Backspace') {
      // Delete
      calculator.delete();
      buttonToAnimate = document.querySelector('button[data-action="delete"]');
    } else if (key === 'Escape') {
      // Clear
      calculator.allClear();
      buttonToAnimate = document.querySelector('button[data-action="all-clear"]');
    } else if (key === '%') {
      // Percentage
      calculator.applyPercent();
      buttonToAnimate = document.querySelector('button[data-action="percent"]');
    }

    // Trigger visual feedback animation for pressed key
    if (buttonToAnimate) {
      buttonToAnimate.classList.add('pressed');
      setTimeout(() => buttonToAnimate.classList.remove('pressed'), 140);
    }

    calculator.updateDisplay();
  });
});