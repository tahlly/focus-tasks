/**
 * TodoFilters.js — segmented control de filtros (Todas / Ativas / Completadas).
 *
 * Implementa o padrão WAI-ARIA Tabs:
 *  - role="tablist" com um único tab "poussável" (roving tabindex);
 *  - setas ← →, Home e End movem e ativam o filtro;
 *  - o painel da lista recebe aria-labelledby do tab ativo;
 *  - badges de contagem são atualizados por setCounts().
 */
(function (global) {
  'use strict';

  const FocusTasks = (global.FocusTasks = global.FocusTasks || {});

  class TodoFilters {
    constructor({ containerId = 'todo-filters', panelId = 'todo-panel', onChange } = {}) {
      this.onChange = onChange;
      this.container =
        document.getElementById(containerId) || document.querySelector('[role="tablist"]');
      this.panel = document.getElementById(panelId);
      this.tabs = Array.from(this.container.querySelectorAll('[role="tab"]'));
      this.activeTab = this.tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') || this.tabs[0];

      // Delegation no container: um listener cobre todos os tabs.
      this.container.addEventListener('click', (event) => {
        const tab = event.target.closest('[role="tab"]');
        if (tab) this._select(tab);
      });

      this.container.addEventListener('keydown', (event) => this._handleKeydown(event));
    }

    /** Sincroniza a aparência/estado do filtro ativo (chamado após cada render). */
    setActive(filter) {
      const tab = this.tabs.find((item) => item.dataset.filter === filter);
      if (!tab) return;
      this._apply(tab, false);
    }

    /** Atualiza os badges de contagem (total / ativas / concluídas). */
    setCounts({ all = 0, active = 0, completed = 0 } = {}) {
      const values = { all, active, completed };
      this.tabs.forEach((tab) => {
        const badge = tab.querySelector('[data-count]');
        if (badge) badge.textContent = String(values[tab.dataset.filter] ?? 0);
      });
    }

    _select(tab) {
      this._apply(tab, true);
      if (typeof this.onChange === 'function') this.onChange(tab.dataset.filter);
    }

    /** Aplica seleção: aria-selected, tabindex e rótulo do painel. */
    _apply(tab, moveFocus) {
      this.activeTab = tab;

      this.tabs.forEach((item) => {
        const isActive = item === tab;
        item.setAttribute('aria-selected', String(isActive));
        item.tabIndex = isActive ? 0 : -1;
      });

      if (this.panel) this.panel.setAttribute('aria-labelledby', tab.id);
      if (moveFocus) tab.focus();
    }

    _handleKeydown(event) {
      const tab = event.target.closest('[role="tab"]');
      if (!tab) return;

      const current = this.tabs.indexOf(tab);
      let next = null;

      if (event.key === 'ArrowRight') next = (current + 1) % this.tabs.length;
      else if (event.key === 'ArrowLeft') next = (current - 1 + this.tabs.length) % this.tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = this.tabs.length - 1;
      else if (event.key === 'Enter' || event.key === ' ') next = current;

      if (next === null) return;

      event.preventDefault();
      this._select(this.tabs[next]);
    }
  }

  FocusTasks.TodoFilters = TodoFilters;
})(window);
