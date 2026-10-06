/**
 * TodoInput.js — campo de nova tarefa.
 *
 * Valida o texto (não permite tarefa vazia) antes de repassar ao estado,
 * exibe erro acessível (role="alert" + aria-invalid) e limpa o campo
 * após um add bem-sucedido. Enter e botão "Adicionar" disparam o mesmo
 * caminho, pois o botão é type="submit" dentro do <form>.
 */
(function (global) {
  'use strict';

  const FocusTasks = (global.FocusTasks = global.FocusTasks || {});

  class TodoInput {
    constructor({ onSubmit, formId = 'todo-form', inputId = 'todo-text', errorId = 'todo-error', maxLength = 120 } = {}) {
      this.onSubmit = onSubmit;
      this.maxLength = maxLength;
      this.form = document.getElementById(formId);
      this.field = document.getElementById(inputId);
      this.error = document.getElementById(errorId);

      this._handleSubmit = this._handleSubmit.bind(this);
      this._handleInput = this._handleInput.bind(this);

      this.form.addEventListener('submit', this._handleSubmit);
      this.field.addEventListener('input', this._handleInput);
    }

    /** Devolve o foco ao campo (usado pelos atalhos de teclado). */
    focus() {
      this.field.focus();
    }

    clear() {
      this.field.value = '';
      this._hideError();
    }

    _handleSubmit(event) {
      event.preventDefault();

      const value = this.field.value;

      // Validação: tarefa vazia (ou só espaços) não entra na lista.
      if (!value.replace(/\s+/g, '').length) {
        this._showError('Digite uma tarefa para adicionar.');
        this.field.focus();
        return;
      }

      if (value.trim().length > this.maxLength) {
        this._showError(`A tarefa pode ter no máximo ${this.maxLength} caracteres.`);
        this.field.focus();
        return;
      }

      const todo = this.onSubmit(value);

      if (!todo) {
        this._showError('Não foi possível adicionar essa tarefa.');
        this.field.focus();
        return;
      }

      this.clear();
    }

    /** Limpa o erro assim que o usuário volta a digitar. */
    _handleInput() {
      if (this.error.textContent) this._hideError();
    }

    _showError(message) {
      this.error.textContent = message;
      this.field.setAttribute('aria-invalid', 'true');
      // Reinicia a animação de "shake" do container.
      this.form.classList.remove('is-invalid');
      void this.form.offsetWidth;
      this.form.classList.add('is-invalid');
    }

    _hideError() {
      this.error.textContent = '';
      this.field.removeAttribute('aria-invalid');
      this.form.classList.remove('is-invalid');
    }
  }

  FocusTasks.TodoInput = TodoInput;
})(window);
