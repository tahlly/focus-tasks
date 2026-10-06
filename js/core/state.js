/**
 * state.js — núcleo de estado do Focus Tasks (CRUD).
 *
 * Responsabilidades:
 *  - manter o array de tarefas { id, text, completed, createdAt };
 *  - expor as operações: addTodo, updateTodo, toggleTodo, deleteTodo,
 *    restoreTodo (desfazer), filterTodos, clearCompleted e reorder;
 *  - persistir tarefas e filtro via FocusTasks.Storage (storage.js);
 *  - notificar a UI via subscribe()/emit().
 *
 * Depende de js/core/storage.js (carregar antes deste arquivo).
 */
(function (global) {
  'use strict';

  const FocusTasks = (global.FocusTasks = global.FocusTasks || {});

  /** Wrapper de localStorage (ver js/core/storage.js). */
  const Storage = FocusTasks.Storage || null;
  const KEYS = (Storage && Storage.keys) || {
    todos: 'focus-tasks:todos:v1',
    filter: 'focus-tasks:filter:v1',
    theme: 'focus-tasks:theme:v1'
  };

  const STORAGE_KEY = KEYS.todos;
  const FILTER_KEY = KEYS.filter;
  const THEME_KEY = KEYS.theme;
  const MAX_LENGTH = 120;
  const FILTERS = ['all', 'active', 'completed'];

  /** Tarefas de exemplo exibidas apenas na primeira visita. */
  const SEED = [
    { text: 'Revisar as prioridades da semana', completed: false },
    { text: 'Enviar o relatório para a equipe', completed: true },
    { text: 'Reservar 25 minutos para foco profundo', completed: false }
  ];

  /** Identificador único (crypto.randomUUID com fallback). */
  const createId = () => {
    if (global.crypto && typeof global.crypto.randomUUID === 'function') {
      return global.crypto.randomUUID();
    }
    return `todo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  };

  /** Fábrica de tarefa com o formato do estado. */
  const createTodo = (text, completed = false) => ({
    id: createId(),
    text,
    completed: Boolean(completed),
    createdAt: new Date().toISOString()
  });

  /** Normaliza a entrada: colapsa espaços e remove pontas. */
  const normalizeText = (value) => String(value == null ? '' : value).replace(/\s+/g, ' ').trim();

  class TodoStore {
    constructor() {
      this.todos = [];
      this.filter = 'all';
      this.listeners = new Set();
      this._restore();
    }

    /** Assina um listener chamado a cada mutação. Retorna a função de unsubscribe. */
    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }

    /** Fotografia imutável do estado para a UI. */
    getState() {
      return {
        todos: this.todos.slice(),
        filter: this.filter,
        totalCount: this.todos.length,
        activeCount: this.getActiveCount(),
        completedCount: this.getCompletedCount()
      };
    }

    /* ------------------------------ CRUD ------------------------------ */

    /** CREATE — valida, normaliza e insere no topo. Retorna a tarefa ou null. */
    addTodo(rawText) {
      const text = normalizeText(rawText);
      if (!text || text.length > MAX_LENGTH) return null;

      const todo = createTodo(text);
      this.todos = [todo, ...this.todos];
      this._persist();
      this._emit();
      return todo;
    }

    /** READ — devolve as tarefas do filtro atual (ou do filtro informado). */
    filterTodos(filter = this.filter) {
      switch (filter) {
        case 'active':
          return this.todos.filter((todo) => !todo.completed);
        case 'completed':
          return this.todos.filter((todo) => todo.completed);
        default:
          return this.todos.slice();
      }
    }

    /** UPDATE — edita o texto de uma tarefa. Retorna a tarefa ou null se inválida. */
    updateTodo(id, rawText) {
      const text = normalizeText(rawText);
      if (!text || text.length > MAX_LENGTH) return null;

      const target = this.todos.find((todo) => todo.id === id);
      if (!target) return null;

      this.todos = this.todos.map((todo) => (todo.id === id ? { ...todo, text } : todo));
      this._persist();
      this._emit();
      return this.todos.find((todo) => todo.id === id);
    }

    /** UPDATE — alterna completed. Retorna a tarefa atualizada ou null. */
    toggleTodo(id) {
      const target = this.todos.find((todo) => todo.id === id);
      if (!target) return null;

      this.todos = this.todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      );
      this._persist();
      this._emit();
      return this.todos.find((todo) => todo.id === id);
    }

    /**
     * DELETE — remove uma tarefa pelo id.
     * @returns {{todo: Object, index: number}|null} cópia da tarefa removida e
     *   sua posição original (usadas pelo desfazer) ou null se o id não existir.
     */
    deleteTodo(id) {
      const index = this.todos.findIndex((todo) => todo.id === id);
      if (index < 0) return null;

      const removed = this.todos[index];
      this.todos = this.todos.filter((todo) => todo.id !== id);
      this._persist();
      this._emit();
      return { todo: removed, index };
    }

    /**
     * RESTORE — reinsere uma tarefa removida (desfazer) na posição original.
     * @param {Object} todo tarefa devolvida por deleteTodo
     * @param {number} index posição original da tarefa
     * @returns {Object|null} tarefa restaurada ou null se inválida/já existente.
     */
    restoreTodo(todo, index) {
      if (!todo || typeof todo.text !== 'string' || !normalizeText(todo.text)) return null;
      if (this.todos.some((item) => item.id === todo.id)) return null;

      const restored = {
        id: typeof todo.id === 'string' && todo.id ? todo.id : createId(),
        text: normalizeText(todo.text).slice(0, MAX_LENGTH),
        completed: Boolean(todo.completed),
        createdAt:
          typeof todo.createdAt === 'string' && !Number.isNaN(Date.parse(todo.createdAt))
            ? todo.createdAt
            : new Date().toISOString()
      };

      const at = Math.max(0, Math.min(Number.isInteger(index) ? index : this.todos.length, this.todos.length));
      this.todos = [...this.todos.slice(0, at), restored, ...this.todos.slice(at)];
      this._persist();
      this._emit();
      return restored;
    }

    /** DELETE em massa — remove todas as concluídas. Retorna quantas saíram. */
    clearCompleted() {
      const count = this.getCompletedCount();
      if (count === 0) return 0;

      this.todos = this.todos.filter((todo) => !todo.completed);
      this._persist();
      this._emit();
      return count;
    }

    /**
     * REORDER — move `dragId` antes ou depois de `targetId`.
     * Funciona mesmo com filtro ativo, pois refere-se a ids reais do estado.
     */
    reorder(dragId, targetId, placeAfter = false) {
      if (!dragId || dragId === targetId) return false;

      const dragged = this.todos.find((todo) => todo.id === dragId);
      if (!dragged) return false;

      const rest = this.todos.filter((todo) => todo.id !== dragId);
      const targetIndex = rest.findIndex((todo) => todo.id === targetId);
      if (targetIndex < 0) return false;

      rest.splice(placeAfter ? targetIndex + 1 : targetIndex, 0, dragged);

      const unchanged = rest.every((todo, index) => todo.id === this.todos[index].id);
      if (unchanged) return false;

      this.todos = rest;
      this._persist();
      this._emit();
      return true;
    }

    /* ---------------------------- Contadores --------------------------- */

    getActiveCount() {
      return this.todos.reduce((total, todo) => (todo.completed ? total : total + 1), 0);
    }

    getCompletedCount() {
      return this.todos.reduce((total, todo) => (todo.completed ? total + 1 : total), 0);
    }

    /* ------------------------------ Filtro ----------------------------- */

    setFilter(filter) {
      if (!FILTERS.includes(filter) || filter === this.filter) return;
      this.filter = filter;
      this._persist();
      this._emit();
    }

    /* -------------------------- Export / import ------------------------ */

    /** Serializa o estado para exportação (JSON formatado). */
    exportJSON() {
      return JSON.stringify(
        {
          app: 'focus-tasks',
          version: 1,
          exportedAt: new Date().toISOString(),
          filter: this.filter,
          todos: this.todos
        },
        null,
        2
      );
    }

    /**
     * Importa JSON gerado por exportJSON (ou um array puro de tarefas).
     * Substitui a lista atual após validar cada item.
     */
    importJSON(raw) {
      let parsed;

      try {
        parsed = JSON.parse(raw);
      } catch (error) {
        return { ok: false, error: 'Arquivo inválido: não é um JSON válido.' };
      }

      const source = Array.isArray(parsed) ? parsed : parsed && parsed.todos;

      if (!Array.isArray(source)) {
        return { ok: false, error: 'Arquivo inválido: lista de tarefas não encontrada.' };
      }

      const todos = source
        .filter((todo) => todo && typeof todo.text === 'string' && normalizeText(todo.text))
        .map((todo) => ({
          id: typeof todo.id === 'string' && todo.id ? todo.id : createId(),
          text: normalizeText(todo.text).slice(0, MAX_LENGTH),
          completed: Boolean(todo.completed),
          createdAt:
            typeof todo.createdAt === 'string' && !Number.isNaN(Date.parse(todo.createdAt))
              ? todo.createdAt
              : new Date().toISOString()
        }));

      if (todos.length === 0 && source.length > 0) {
        return { ok: false, error: 'Arquivo sem tarefas válidas.' };
      }

      this.todos = todos;
      this._persist();
      this._emit();
      return { ok: true, count: todos.length };
    }

    /* ---------------------------- Persistência ------------------------- */

    _emit() {
      const snapshot = this.getState();
      this.listeners.forEach((listener) => listener(snapshot));
    }

    _persist() {
      if (!Storage) return false;
      const okTodos = Storage.setJSON(STORAGE_KEY, this.todos);
      const okFilter = Storage.set(FILTER_KEY, this.filter);
      return okTodos && okFilter;
    }

    /** Restaura o estado salvo; na primeira visita carrega as tarefas de exemplo. */
    _restore() {
      let todos = null;

      if (Storage) {
        const storedFilter = Storage.get(FILTER_KEY);
        if (FILTERS.includes(storedFilter)) this.filter = storedFilter;

        const parsed = Storage.getJSON(STORAGE_KEY, null);
        if (Array.isArray(parsed)) todos = parsed;
      }

      if (todos === null) {
        this.todos = SEED.map((item) => createTodo(item.text, item.completed));
        this._persist();
        return;
      }

      this.todos = todos
        .filter((todo) => todo && typeof todo.text === 'string' && normalizeText(todo.text))
        .map((todo) => ({
          id: typeof todo.id === 'string' && todo.id ? todo.id : createId(),
          text: normalizeText(todo.text).slice(0, MAX_LENGTH),
          completed: Boolean(todo.completed),
          createdAt:
            typeof todo.createdAt === 'string' && !Number.isNaN(Date.parse(todo.createdAt))
              ? todo.createdAt
              : new Date().toISOString()
        }));
    }
  }

  FocusTasks.TodoStore = TodoStore;
  FocusTasks.THEME_KEY = THEME_KEY;
  FocusTasks.MAX_LENGTH = MAX_LENGTH;
})(window);
