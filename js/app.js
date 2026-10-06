/**
 * app.js — inicialização e coordenação do Focus Tasks.
 *
 * Conecta estado (TodoStore) aos componentes:
 *  - TodoInput   → adicionar tarefas;
 *  - TodoList    → render, edição inline, drag&drop, exclusão;
 *  - TodoFilters → filtros Todas/Ativas/Completadas.
 *
 * Também concentra: tema claro/escuro, atalhos de teclado,
 * exportação/importação de JSON, contadores dinâmicos e avisos (toast/aria-live).
 *
 * Ordem de carga: storage.js → state.js → componentes → app.js.
 */
(function (global) {
  'use strict';

  const FocusTasks = global.FocusTasks || {};

  const THEME_KEY =
    (FocusTasks.Storage && FocusTasks.Storage.keys.theme) ||
    FocusTasks.THEME_KEY ||
    'focus-tasks:theme:v1';

  /** Textos do estado vazio, por filtro. */
  const EMPTY = {
    fresh: {
      title: 'Tudo em dia! 🎉',
      hint: 'Sua lista está leve — adicione a primeira tarefa quando quiser.'
    },
    allClear: {
      title: 'Tudo em dia! 🎉',
      hint: 'Tudo concluído. Aproveite a sensação de lista vazia.'
    },
    all: {
      title: 'Nenhuma tarefa ainda.',
      hint: 'Use o campo acima para adicionar a sua primeira tarefa.'
    },
    active: {
      title: 'Nenhuma tarefa ativa.',
      hint: 'Tudo o que você tinha já foi concluído.'
    },
    completed: {
      title: 'Nenhuma tarefa concluída.',
      hint: 'Marque uma tarefa como concluída para ela aparecer aqui.'
    }
  };

  /**
   * Escolhe o estado vazio conforme o estado atual.
   * Sem pendências → celebração ("Tudo em dia! 🎉"); caso contrário, o texto
   * do filtro ativo.
   */
  const emptyFor = (state) => {
    if (state.activeCount === 0) {
      const entry = state.totalCount ? EMPTY.allClear : EMPTY.fresh;
      return { ...entry, celebrate: true };
    }
    return { ...(EMPTY[state.filter] || EMPTY.all), celebrate: false };
  };

  /** Saudação conforme a hora local (Bom dia / Boa tarde / Boa noite). */
  const greeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Bom dia';
    if (hour >= 12 && hour < 19) return 'Boa tarde';
    return 'Boa noite';
  };

  const prefersReducedMotion = () =>
    typeof global.matchMedia === 'function' &&
    global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const plural = (count, singular, pluralForm) => (count === 1 ? singular : pluralForm);

  /* ------------------------------ Revelação em scroll ------------------------------ */

  function initReveal() {
    const items = Array.from(document.querySelectorAll('.reveal'));

    if (prefersReducedMotion() || typeof global.IntersectionObserver !== 'function') {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new global.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    items.forEach((item) => observer.observe(item));
  }

  /* --------------------------------- Tema --------------------------------- */

  function initTheme() {
    const button = document.getElementById('theme-toggle');
    if (!button) return { toggle: () => {} };

    const Storage = FocusTasks.Storage;
    const stored = Storage ? Storage.get(THEME_KEY) : null;
    const media =
      typeof global.matchMedia === 'function'
        ? global.matchMedia('(prefers-color-scheme: dark)')
        : null;
    const themeColor = document.querySelector('meta[name="theme-color"]');

    const systemDark = media ? media.matches : false;
    const hasPreference = stored === 'dark' || stored === 'light';

    const apply = (theme, persist) => {
      const isDark = theme === 'dark';
      document.documentElement.dataset.theme = theme;
      button.setAttribute('aria-checked', String(isDark));
      button.setAttribute('aria-label', isDark ? 'Desativar modo escuro' : 'Ativar modo escuro');
      if (themeColor) themeColor.content = isDark ? '#0B1220' : '#F5F7FA';
      // Só grava quando o usuário escolhe: sem escolha, o sistema manda.
      if (persist && Storage) Storage.set(THEME_KEY, theme);
    };

    apply(hasPreference ? stored : systemDark ? 'dark' : 'light', false);

    // Sem escolha salva, acompanha o sistema em tempo real.
    if (!hasPreference && media && typeof media.addEventListener === 'function') {
      media.addEventListener('change', (event) => apply(event.matches ? 'dark' : 'light', false));
    }

    button.addEventListener('click', () => {
      apply(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
    });

    return { toggle: () => button.click() };
  }

  /* ------------------------------- Aplicação ------------------------------- */

  function init() {
    if (typeof FocusTasks.TodoStore !== 'function') return;

    const store = new FocusTasks.TodoStore();

    // Elementos da página
    const status = document.getElementById('sr-status');
    const counter = document.getElementById('active-counter');
    const greetingEl = document.getElementById('greeting');
    const hint = document.getElementById('list-hint');
    const clearButton = document.getElementById('clear-completed');
    const exportButton = document.getElementById('export-tasks');
    const importButton = document.getElementById('import-tasks');
    const fileInput = document.getElementById('import-file');
    const toastEl = document.getElementById('toast');
    const undoNotice = document.getElementById('undo-notice');

    // Estado transitório da UI (usado no próximo render)
    let enterId = null;
    let pulseId = null;
    let pendingFocus = null;
    let renderScheduled = false;
    let firstRender = true;
    let lastActiveCount = -1;
    let toastTimer = null;
    let undoState = null;
    let undoTimer = null;

    /** Anúncio discreto para leitores de tela (fora da tela). */
    const announce = (message) => {
      status.textContent = '';
      global.setTimeout(() => {
        status.textContent = message;
      }, 60);
    };

    /** Feedback visual curto para exportação/importação. */
    const toast = (message) => {
      if (!toastEl) return;
      toastEl.textContent = message;
      toastEl.hidden = false;
      global.clearTimeout(toastTimer);
      toastTimer = global.setTimeout(() => {
        toastEl.hidden = true;
      }, 3200);
    };

    /* --------------------------- Desfazer exclusão --------------------------- */

    /** Duração do aviso "Tarefa removida. Desfazer". */
    const UNDO_DURATION = 6000;

    /** Oculta o aviso; se o botão estava focado, devolve o foco ao input. */
    const hideUndo = () => {
      global.clearTimeout(undoTimer);
      undoTimer = null;
      undoState = null;
      if (!undoNotice) return;
      if (undoNotice.contains(document.activeElement)) input.focus();
      undoNotice.innerHTML = '';
    };

    /**
     * Mostra o aviso com o botão "Desfazer".
     * Repor o innerHTML recria os nós e, assim, dispara a animação CSS
     * (trigger via JS — mesmo padrão do resto da interface).
     */
    const showUndo = ({ todo, index }) => {
      if (!undoNotice) return;
      hideUndo();
      undoState = { todo, index };
      undoNotice.innerHTML =
        '<span class="undo-notice__text">Tarefa removida.</span>' +
        '<button type="button" class="undo-notice__btn" data-action="undo">Desfazer</button>';
      undoTimer = global.setTimeout(hideUndo, UNDO_DURATION);
    };

    // Delegation: um único listener cobre o botão, recriado a cada exclusão.
    if (undoNotice) {
      undoNotice.addEventListener('click', (event) => {
        const button = event.target.closest('[data-action="undo"]');
        if (!button || !undoState) return;

        const { todo, index } = undoState;
        const restored = store.restoreTodo(todo, index);
        hideUndo();
        if (!restored) return;

        pendingFocus = { type: 'toggle', id: restored.id };
        announce('Tarefa restaurada.');
      });
    }

    /* ------------------------------ Componentes ------------------------------ */

    const list = new FocusTasks.TodoList({
      // Toggle: guarda o "pulse" quando a tarefa acabou de ser concluída.
      onToggle: (id) => {
        const updated = store.toggleTodo(id);
        if (updated && updated.completed) pulseId = id;
        pendingFocus = { type: 'toggle', id };
      },

      onDelete: (id, focusId) => {
        const removed = store.deleteTodo(id);
        pendingFocus = { type: 'delete', id: focusId };
        // O aviso (role="status") faz o anúncio aos leitores de tela.
        if (removed) showUndo(removed);
      },

      // Update: 'commit' (Enter/botão) devolve o foco; 'blur' preserva o destino.
      onEdit: (id, text, source) => {
        const updated = store.updateTodo(id, text);
        if (!updated) {
          announce('A tarefa não pode ficar vazia.');
          return false;
        }
        if (source !== 'blur') pendingFocus = { type: 'edit', id };
        announce('Tarefa atualizada.');
        return true;
      },

      onReorder: (dragId, targetId, placeAfter) => {
        if (!store.reorder(dragId, targetId, placeAfter)) return;
        pendingFocus = { type: 'toggle', id: dragId };
        announce('Ordem das tarefas atualizada.');
      }
    });

    const filters = new FocusTasks.TodoFilters({
      onChange: (filter) => store.setFilter(filter)
    });

    const input = new FocusTasks.TodoInput({
      onSubmit: (value) => {
        const todo = store.addTodo(value);
        if (!todo) return null;

        enterId = todo.id;
        // Em "Completadas" a nova tarefa não apareceria: volta para "Todas".
        if (store.filter === 'completed') store.setFilter('all');

        return todo;
      }
    });

    const theme = initTheme();

    /* ------------------------- Botão flutuante (+) ------------------------- */

    // No celular o submit inline é escondido (CSS) e o FAB assume o papel:
    // dispara o mesmo envio do form e devolve o foco ao campo.
    const fab = document.getElementById('fab-add');
    const form = document.getElementById('todo-form');

    if (fab && form) {
      fab.addEventListener('click', () => {
        const rect = form.getBoundingClientRect();
        const inView = rect.top >= 0 && rect.bottom <= (global.innerHeight || 0);
        if (!inView) {
          form.scrollIntoView({
            block: 'center',
            behavior: prefersReducedMotion() ? 'auto' : 'smooth'
          });
        }

        if (typeof form.requestSubmit === 'function') {
          form.requestSubmit();
        } else {
          form.dispatchEvent(new global.Event('submit', { cancelable: true }));
        }
        input.focus();
      });

      // Some enquanto o campo está em foco (não cobre o teclado virtual).
      form.addEventListener('focusin', () => fab.classList.add('is-away'));
      form.addEventListener('focusout', (event) => {
        if (!form.contains(event.relatedTarget)) fab.classList.remove('is-away');
      });
    }

    /* -------------------------------- Render -------------------------------- */

    function render(state) {
      const visible = store.filterTodos(state.filter);
      const empty = emptyFor(state);

      list.render(visible, {
        enterId,
        pulseId,
        stagger: firstRender,
        emptyMessage: empty.title,
        emptyHint: empty.hint,
        emptyCelebrate: empty.celebrate
      });

      enterId = null;
      pulseId = null;
      firstRender = false;

      // Saudação contextual (texto estático: o anúncio ao leitor de tela
      // fica a cargo do contador, que é a região viva)
      if (greetingEl) {
        greetingEl.textContent = state.activeCount
          ? `${greeting()}! Você tem ${state.activeCount} ${plural(
              state.activeCount,
              'tarefa',
              'tarefas'
            )} para hoje`
          : `${greeting()}! Nada pendente para hoje`;
      }

      // Filtros + contadores
      filters.setActive(state.filter);
      filters.setCounts({
        all: state.totalCount,
        active: state.activeCount,
        completed: state.completedCount
      });

      // Contador de pendências no topo ("3 tarefas restantes hoje") com
      // "pop" quando o valor muda
      const nextCount = state.activeCount
        ? `${state.activeCount} ${plural(state.activeCount, 'tarefa restante', 'tarefas restantes')} hoje`
        : 'Nenhuma tarefa restante';
      if (state.activeCount !== lastActiveCount && lastActiveCount !== -1 && counter) {
        counter.classList.remove('is-bumped');
        void counter.offsetWidth;
        counter.classList.add('is-bumped');
      }
      lastActiveCount = state.activeCount;
      if (counter) counter.textContent = nextCount;

      // Rodapé da lista + botão destrutivo
      if (hint) {
        hint.textContent = state.totalCount
          ? `${state.activeCount} ${plural(state.activeCount, 'pendente', 'pendentes')} · ${state.completedCount} ${plural(state.completedCount, 'concluída', 'concluídas')}`
          : 'Nenhuma tarefa registrada.';
      }
      clearButton.disabled = state.completedCount === 0;

      // Restauração de foco após re-render
      if (pendingFocus) {
        const focus = pendingFocus;
        pendingFocus = null;

        if (focus.type === 'toggle') {
          if (!list.focusToggle(focus.id)) input.focus();
        } else if (focus.type === 'edit') {
          if (!list.focusEdit(focus.id)) input.focus();
        } else if (focus.type === 'delete') {
          if (!list.focusDelete(focus.id)) input.focus();
        } else {
          input.focus();
        }
      }
    }

    /** Render em microtask: garante que toda a mutação síncrona do turno
     *  (ex.: addTodo + setFilter) seja refletida em um único render. */
    const scheduleRender = () => {
      if (renderScheduled) return;
      renderScheduled = true;
      global.queueMicrotask(() => {
        renderScheduled = false;
        render(store.getState());
      });
    };

    store.subscribe(scheduleRender);

    /* --------------------------- Ações do rodapé --------------------------- */

    clearButton.addEventListener('click', () => {
      const removed = store.clearCompleted();
      if (!removed) return;

      pendingFocus = { type: 'input' };
      announce(
        `${removed} ${plural(removed, 'tarefa concluída removida', 'tarefas concluídas removidas')}.`
      );
    });

    /* -------------------------- Exportar / importar ------------------------- */

    const exportTasks = () => {
      const json = store.exportJSON();

      if (typeof global.Blob !== 'function' || typeof global.URL.createObjectURL !== 'function') {
        // Ambiente sem suporte: entrega o JSON via prompt (fallback).
        global.prompt('Copie o JSON da sua lista:', json);
        return;
      }

      const blob = new global.Blob([json], { type: 'application/json' });
      const url = global.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const day = new Date().toISOString().slice(0, 10);

      link.href = url;
      link.download = `focus-tasks-${day}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      global.setTimeout(() => global.URL.revokeObjectURL(url), 1000);

      toast('Lista exportada em JSON.');
    };

    const importTasks = () => {
      if (fileInput) fileInput.click();
    };

    if (exportButton) exportButton.addEventListener('click', exportTasks);
    if (importButton) importButton.addEventListener('click', importTasks);

    if (fileInput) {
      fileInput.addEventListener('change', () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;

        const reader = new global.FileReader();

        reader.onload = () => {
          const result = store.importJSON(String(reader.result));
          if (result.ok) {
            pendingFocus = null;
            firstRender = true;
            toast(`${result.count} ${plural(result.count, 'tarefa importada', 'tarefas importadas')}.`);
            announce('Importação concluída.');
          } else {
            toast(result.error);
            announce(result.error);
          }
        };

        reader.onerror = () => toast('Não foi possível ler o arquivo.');

        reader.readAsText(file);
        fileInput.value = '';
      });
    }

    /* --------------------------- Atalhos de teclado -------------------------- */

    document.addEventListener('keydown', (event) => {
      const target = event.target;
      const typing =
        target instanceof Element &&
        target.matches('input, textarea, select, [contenteditable="true"]');

      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (typing) return;

      switch (event.key) {
        case '/': // foca o campo de nova tarefa
          event.preventDefault();
          input.focus();
          break;
        case '1':
          document.getElementById('tab-all').click();
          break;
        case '2':
          document.getElementById('tab-active').click();
          break;
        case '3':
          document.getElementById('tab-completed').click();
          break;
        case 't':
        case 'T':
          theme.toggle();
          break;
        default:
          break;
      }
    });

    /* -------------------------------- Início -------------------------------- */

    render(store.getState());
    initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})(window);
