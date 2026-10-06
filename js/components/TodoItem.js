/**
 * TodoItem.js — templates de uma tarefa e do estado vazio.
 *
 * Responsável somente pela MARCAÇÃO HTML:
 *  - template(item, options)      → <li> de uma tarefa (checkbox, texto,
 *    edição inline e ações), com classes de animação conforme as opções;
 *  - emptyTemplate(message, hint) → <li> ilustrado quando não há itens.
 *
 * A delegação de eventos, foco e animações ficam em TodoList.js.
 */
(function (global) {
  'use strict';

  const FocusTasks = (global.FocusTasks = global.FocusTasks || {});

  /** Escapa texto injetado no HTML (previne XSS / quebra de markup). */
  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  /** Data de criação no formato curto pt-BR (ex.: "06 out."). */
  const formatDate = (isoDate) => {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  };

  /** Ícones SVG reutilizados pelos botões de ação. */
  const ICONS = {
    edit:
      '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false">' +
      '<path d="M13.4 3.9a1.8 1.8 0 0 1 2.6 2.6l-8.3 8.4-3.5.9.9-3.5 8.3-8.4Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"></path>' +
      '<path d="M12 5.4 14.7 8.1" fill="none" stroke="currentColor" stroke-width="1.6"></path></svg>',
    trash:
      '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false">' +
      '<path d="M4 6h12M8 6V4.5A1.5 1.5 0 0 1 9.5 3h1A1.5 1.5 0 0 1 12 4.5V6M6.5 6l.7 10a1.5 1.5 0 0 0 1.5 1.4h2.6a1.5 1.5 0 0 0 1.5-1.4l.7-10M9 9.5v4.5M11 9.5v4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    check:
      '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false">' +
      '<path d="m4.5 10.5 3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    close:
      '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false">' +
      '<path d="M5.5 5.5l9 9M14.5 5.5l-9 9" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"></path></svg>'
  };

  class TodoItem {
    /**
     * Markup de uma tarefa.
     * @param {Object} todo { id, text, completed, createdAt }
     * @param {Object} options { index, stagger, enterId, pulseId, editingId }
     * @returns {string} HTML do <li>
     */
    template(todo, { index = 0, stagger = false, enterId = null, pulseId = null, editingId = null } = {}) {
      const label = escapeHtml(todo.text);
      const classes = ['todo-item'];

      if (todo.completed) classes.push('is-done');
      if (todo.id === enterId) classes.push('is-entering');
      if (todo.id === pulseId) classes.push('is-completing');
      if (stagger && index < TodoItem.STAGGER_LIMIT) classes.push('is-staggered');

      const delay =
        stagger && index < TodoItem.STAGGER_LIMIT ? ` style="animation-delay:${index * 40}ms"` : '';
      const editing = editingId === todo.id;
      const editId = `edit-${todo.id}`;

      return `
        <li class="${classes.join(' ')}${editing ? ' is-editing' : ''}" data-id="${escapeHtml(todo.id)}" draggable="true"${delay}>
          <label class="todo-item__label">
            <input
              type="checkbox"
              class="todo-item__input sr-only"
              data-action="toggle"
              ${todo.completed ? 'checked' : ''}
              aria-label="Concluir tarefa: ${label}"
            >
            <span class="todo-item__box" aria-hidden="true">
              <svg class="todo-item__check" viewBox="0 0 16 16" focusable="false">
                <path d="M3 8.4 6.4 11.8 13 4.6"></path>
              </svg>
            </span>
          </label>

          <div class="todo-item__body">
            <p class="todo-item__text">${label}</p>
            <p class="todo-item__meta">Adicionada em ${formatDate(todo.createdAt)}</p>

            <div class="todo-item__editor">
              <label class="sr-only" for="${editId}">Editar tarefa: ${label}</label>
              <input
                class="todo-edit__field"
                id="${editId}"
                type="text"
                maxlength="120"
                value="${label}"
                data-action="edit-field"
                autocomplete="off"
              >
              <div class="todo-edit__actions">
                <button type="button" class="icon-btn" data-action="save-edit" aria-label="Salvar tarefa: ${label}">
                  ${ICONS.check}
                </button>
                <button type="button" class="icon-btn" data-action="cancel-edit" aria-label="Cancelar edição">
                  ${ICONS.close}
                </button>
              </div>
            </div>
          </div>

          <div class="todo-item__actions">
            <button type="button" class="icon-btn" data-action="edit" aria-label="Editar tarefa: ${label}">
              ${ICONS.edit}
            </button>
            <button type="button" class="icon-btn" data-action="delete" aria-label="Excluir tarefa: ${label}">
              ${ICONS.trash}
            </button>
          </div>
        </li>`;
    }

    /**
     * Estado vazio ilustrado (desenho em SVG + título e apoio).
     * @param {string} message título
     * @param {string} hint texto de apoio
     * @param {boolean} celebrate variante "Tudo em dia! 🎉" (com confetes)
     * @returns {string} HTML do <li>
     */
    emptyTemplate(message, hint, celebrate = false) {
      const confetti = celebrate
        ? [
            '<circle class="empty-art__confetti" cx="26" cy="34" r="4.5" fill="var(--primary-text)" style="animation-delay:180ms"></circle>',
            '<circle class="empty-art__confetti" cx="136" cy="30" r="3.5" fill="var(--success-text)" style="animation-delay:280ms"></circle>',
            '<path class="empty-art__confetti" d="M20 74l7-3.5" fill="none" stroke="var(--destructive-text)" stroke-width="3.5" stroke-linecap="round" style="animation-delay:360ms"></path>',
            '<path class="empty-art__confetti" d="M134 66l7 4" fill="none" stroke="var(--primary-text)" stroke-width="3.5" stroke-linecap="round" style="animation-delay:240ms"></path>',
            '<circle class="empty-art__confetti" cx="34" cy="102" r="3" fill="var(--success-text)" style="animation-delay:320ms"></circle>',
            '<path class="empty-art__confetti" d="M124 104l6-2" fill="none" stroke="var(--destructive-text)" stroke-width="3.5" stroke-linecap="round" style="animation-delay:420ms"></path>'
          ].join('')
        : '';

      return `
        <li class="todo-empty${celebrate ? ' todo-empty--celebrate' : ''}">
          <svg class="empty-art" viewBox="0 0 160 120" width="160" height="120" aria-hidden="true" focusable="false">
            ${confetti}
            <rect x="38" y="18" width="84" height="94" rx="10" fill="var(--surface)" stroke="var(--border)" stroke-width="2"></rect>
            <rect x="62" y="10" width="36" height="16" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2"></rect>
            <path d="M54 50h52M54 68h40M54 86h28" stroke="var(--border)" stroke-width="6" stroke-linecap="round"></path>
            <circle cx="124" cy="88" r="18" fill="var(--success-soft)" stroke="var(--success)" stroke-width="2"></circle>
            <path d="m117 88 5 5 9-11" fill="none" stroke="var(--success)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></path>
          </svg>
          <p class="empty-state__title">${escapeHtml(message)}</p>
          <p class="empty-state__hint">${escapeHtml(hint)}</p>
        </li>`;
    }
  }

  /** Limite de itens com stagger escalonado (evita fila longa). */
  TodoItem.STAGGER_LIMIT = 12;

  FocusTasks.TodoItem = TodoItem;
  FocusTasks.escapeHtml = escapeHtml;
})(window);
