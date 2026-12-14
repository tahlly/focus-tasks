/**
 * TodoList.js — renderização e interação da lista de tarefas.
 *
 * Usa TodoItem.js para o markup e mantém a lógica de:
 *  - UMA escuta por evento na <ul> (event delegation) para change, click,
 *    dblclick, keydown, focusout, drag&drop e animationend;
 *  - edição inline (iniciar/salvar/cancelar/foco);
 *  - remoção animada antes de notificar o estado;
 *  - reordenação por drag and drop e por teclado (Alt + ↑/↓);
 *  - restauração de foco após re-render (a11y).
 */
(function (global) {
  'use strict';

  const FocusTasks = (global.FocusTasks = global.FocusTasks || {});

  /** Duração do fade-out antes de o item sair do DOM (deve casar com o CSS). */
  const REMOVE_DELAY = 200;
  /** Duração do "pop"/risca de conclusão antes de limpar a classe (deve
   *  casar com a microinteração mais longa em animations.css). */
  const PULSE_DELAY = 560;

  /** Respeita a preferência do sistema por menos movimento. */
  const prefersReducedMotion = () =>
    typeof global.matchMedia === 'function' &&
    global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  class TodoList {
    constructor({ containerId = 'todo-list', onToggle, onDelete, onEdit, onReorder } = {}) {
      this.list = document.getElementById(containerId);
      this.onToggle = onToggle;
      this.onDelete = onDelete;
      this.onEdit = onEdit;
      this.onReorder = onReorder;

      /** Instância de template (markup puro, sem estado). */
      this.item = new FocusTasks.TodoItem();

      this.editingId = null;
      this.dragId = null;

      // Delegation: um listener por evento cobre todos os itens da lista.
      this.list.addEventListener('change', (event) => this._handleChange(event));
      this.list.addEventListener('click', (event) => this._handleClick(event));
      this.list.addEventListener('dblclick', (event) => this._handleDblClick(event));
      this.list.addEventListener('keydown', (event) => this._handleKeydown(event));
      this.list.addEventListener('focusout', (event) => this._handleFocusOut(event));
      this.list.addEventListener('dragstart', (event) => this._handleDragStart(event));
      this.list.addEventListener('dragover', (event) => this._handleDragOver(event));
      this.list.addEventListener('drop', (event) => this._handleDrop(event));
      this.list.addEventListener('dragend', () => this._clearDragState());
      // Impede que clicar em Salvar/Cancelar roube o foco antes do clique (blur salvaria antes).
      this.list.addEventListener('mousedown', (event) => {
        if (event.target.closest('[data-action="save-edit"], [data-action="cancel-edit"]')) {
          event.preventDefault();
        }
      });
      // Encerra a classe de stagger quando a animação termina.
      this.list.addEventListener('animationend', (event) => {
        const item = event.target.closest && event.target.closest('.todo-item');
        if (item) item.classList.remove('is-staggered');
      });
    }

    /**
     * Renderiza a lista (innerHTML com templates do TodoItem).
     * @param {Array} todos tarefas visíveis (já filtradas pelo app)
     * @param {Object} options { enterId, pulseId, stagger, emptyMessage, emptyHint, emptyCelebrate }
     */
    render(todos, { enterId = null, pulseId = null, stagger = false, emptyMessage = '', emptyHint = '', emptyCelebrate = false } = {}) {
      this.list.innerHTML = todos.length
        ? todos
            .map((todo, index) =>
              this.item.template(todo, { index, stagger, enterId, pulseId, editingId: this.editingId })
            )
            .join('')
        : this.item.emptyTemplate(emptyMessage, emptyHint, emptyCelebrate);

      if (prefersReducedMotion()) return;

      // Animação de entrada: remove a classe no quadro seguinte para disparar a transição.
      if (enterId) {
        const element = this._itemById(enterId);
        if (element) {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => element.classList.remove('is-entering'));
          });
        }
      }

      // Pulso de conclusão: limpa a classe depois da animação para não repetir.
      if (pulseId) {
        const element = this._itemById(pulseId);
        if (element) global.setTimeout(() => element.classList.remove('is-completing'), PULSE_DELAY);
      }
    }

    /* ------------------------- Foco (a11y) ------------------------- */

    focusToggle(id) {
      const input = this.list.querySelector(`[data-id="${id}"] .todo-item__input`);
      if (!input) return false;
      input.focus();
      return true;
    }

    focusDelete(id) {
      return this._focusAction(id, '[data-action="delete"]');
    }

    focusEdit(id) {
      return this._focusAction(id, '[data-action="edit"]');
    }

    _focusAction(id, selector) {
      if (!id) return false;
      const item = this._itemById(id);
      const button = item && item.querySelector(selector);
      if (!button) return false;
      button.focus();
      return true;
    }

    /* --------------------------- Handlers ----------------------------- */

    _handleChange(event) {
      const input = event.target.closest('[data-action="toggle"]');
      if (!input) return;

      const item = input.closest('.todo-item');
      if (item) this.onToggle(item.dataset.id);
    }

    _handleClick(event) {
      const action = event.target.closest('[data-action]');
      if (!action) return;

      const item = action.closest('.todo-item');
      if (!item) return;

      switch (action.dataset.action) {
        case 'delete':
          this._startRemove(item);
          break;
        case 'edit':
          this._startEdit(item);
          break;
        case 'save-edit':
          this._saveEdit(item);
          break;
        case 'cancel-edit':
          this._cancelEdit(item);
          break;
        default:
          break;
      }
    }

    /** Duplo clique no texto inicia a edição inline. */
    _handleDblClick(event) {
      if (!event.target.closest('.todo-item__text')) return;
      const item = event.target.closest('.todo-item');
      if (item) this._startEdit(item);
    }

    _handleKeydown(event) {
      const field = event.target.closest('[data-action="edit-field"]');

      if (field) {
        const item = field.closest('.todo-item');
        if (event.key === 'Enter') {
          event.preventDefault();
          this._saveEdit(item);
        } else if (event.key === 'Escape') {
          event.preventDefault();
          this._cancelEdit(item);
        }
        return;
      }

      // Reordenação acessível: Alt + seta para cima/baixo na tarefa focada.
      if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
        const item = event.target.closest('.todo-item');
        if (!item) return;
        event.preventDefault();
        this._moveByKeyboard(item, event.key === 'ArrowUp' ? -1 : 1);
      }
    }

    /** Ao sair do campo de edição sem botão explícito, salva o que foi digitado. */
    _handleFocusOut(event) {
      if (!event.target.matches('[data-action="edit-field"]')) return;
      const item = event.target.closest('.todo-item');
      if (item && item.classList.contains('is-editing')) this._saveEdit(item, 'blur');
    }

    /* --------------------------- Edição inline ------------------------ */

    _startEdit(item) {
      if (item.classList.contains('is-editing')) return;

      // Apenas uma edição por vez.
      const open = this.list.querySelector('.is-editing');
      if (open) this._cancelEdit(open);

      const text = item.querySelector('.todo-item__text').textContent;
      const field = item.querySelector('.todo-edit__field');

      field.value = text;
      field.classList.remove('is-invalid');
      item.classList.add('is-editing');
      item.setAttribute('draggable', 'false');
      this.editingId = item.dataset.id;

      field.focus();
      field.select();
    }

    /**
     * Salva a edição; retorna false se o texto estiver vazio (mantém a edição aberta).
     * @param {Element} item elemento <li>
     * @param {'commit'|'blur'} source como a edição foi confirmada:
     *   'commit' (Enter/botão) move o foco de volta; 'blur' preserva o foco do destino.
     */
    _saveEdit(item, source = 'commit') {
      if (!item.classList.contains('is-editing')) return true;

      const field = item.querySelector('.todo-edit__field');
      const id = item.dataset.id;
      const original = item.querySelector('.todo-item__text').textContent;

      // Texto não alterado: apenas encerra a edição sem tocar no estado
      // (evita re-render que quebraria um clique que está acontecendo).
      if (field.value.replace(/\s+/g, ' ').trim() === original) {
        this._endEdit(item, source);
        return true;
      }

      const updated = this.onEdit(id, field.value, source);

      if (!updated) {
        field.classList.add('is-invalid');
        field.setAttribute('aria-invalid', 'true');
        field.focus();
        return false;
      }

      this._endEdit(item, source, false);
      return true;
    }

    /** Aplica o estado visual de "fora da edição". */
    _endEdit(item, source, refocus = true) {
      const field = item.querySelector('.todo-edit__field');
      field.removeAttribute('aria-invalid');
      field.classList.remove('is-invalid');
      item.classList.remove('is-editing');
      item.setAttribute('draggable', 'true');
      this.editingId = null;

      if (refocus && source === 'commit') this.focusEdit(item.dataset.id);
    }

    _cancelEdit(item) {
      if (!item.classList.contains('is-editing')) return;

      const field = item.querySelector('.todo-edit__field');
      field.value = item.querySelector('.todo-item__text').textContent;
      field.classList.remove('is-invalid');
      field.removeAttribute('aria-invalid');
      item.classList.remove('is-editing');
      item.setAttribute('draggable', 'true');
      this.editingId = null;

      this.focusEdit(item.dataset.id);
    }

    /* ------------------------- Remoção animada ------------------------ */

    _startRemove(item) {
      const id = item.dataset.id;
      if (item.classList.contains('is-leaving')) return;

      // Vizinho visível recebe o foco depois que a tarefa sair do DOM.
      const items = Array.from(this.list.querySelectorAll('.todo-item'));
      const index = items.indexOf(item);
      const neighbor = items[index + 1] || items[index - 1] || null;
      const focusId = neighbor ? neighbor.dataset.id : null;
      const finish = () => this.onDelete(id, focusId);

      if (prefersReducedMotion()) {
        finish();
        return;
      }

      item.style.maxHeight = `${item.scrollHeight}px`;
      item.classList.add('is-leaving');
      global.requestAnimationFrame(() => {
        item.style.maxHeight = '0px';
      });
      global.setTimeout(finish, REMOVE_DELAY);
    }

    /* -------------------------- Drag and drop -------------------------- */

    _handleDragStart(event) {
      const item = event.target.closest('.todo-item');
      if (!item || item.classList.contains('is-editing')) {
        event.preventDefault();
        return;
      }

      this.dragId = item.dataset.id;
      item.classList.add('is-dragging');
      event.dataTransfer.effectAllowed = 'move';
      // setData é obrigatório para o Firefox iniciar o arrasto.
      event.dataTransfer.setData('text/plain', this.dragId);
    }

    _handleDragOver(event) {
      if (!this.dragId) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';

      const item = event.target.closest('.todo-item');
      if (!item || item.dataset.id === this.dragId) {
        this._clearDropIndicator();
        return;
      }
      this._clearDropIndicator();
      item.classList.add('is-drag-over');
    }

    _handleDrop(event) {
      event.preventDefault();

      const target = event.target.closest('.todo-item');
      const dragId = this.dragId;
      this._clearDragState();

      if (!dragId || !target || target.dataset.id === dragId) return;

      const rect = target.getBoundingClientRect();
      const placeAfter = event.clientY - rect.top > rect.height / 2;
      this.onReorder(dragId, target.dataset.id, placeAfter);
    }

    _clearDropIndicator() {
      this.list.querySelectorAll('.is-drag-over').forEach((el) => el.classList.remove('is-drag-over'));
    }

    _clearDragState() {
      this._clearDropIndicator();
      this.list.querySelectorAll('.is-dragging').forEach((el) => el.classList.remove('is-dragging'));
      this.dragId = null;
    }

    /** Reordena com teclado usando a mesma semântica do drag and drop. */
    _moveByKeyboard(item, direction) {
      const items = Array.from(this.list.querySelectorAll('.todo-item'));
      const index = items.indexOf(item);
      const neighbor = items[index + direction];
      if (!neighbor) return;

      this.onReorder(item.dataset.id, neighbor.dataset.id, direction > 0);
    }

    _itemById(id) {
      return this.list.querySelector(`[data-id="${id}"]`);
    }
  }

  FocusTasks.TodoList = TodoList;
})(window);
