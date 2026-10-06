/**
 * storage.js — wrapper de persistência (localStorage).
 *
 * Centraliza TODA a leitura/gravação local:
 *  - expõe as chaves canônicas em STORAGE_KEYS;
 *  - trata JSON inválido, quota cheia e ambientes sem localStorage;
 *  - mantém a API pequena: get/set/remove + getJSON/setJSON.
 *
 * O estado (state.js) usa este módulo e nunca toca em localStorage direto.
 */
(function (global) {
  'use strict';

  const FocusTasks = (global.FocusTasks = global.FocusTasks || {});

  /** Chaves usadas pelo app (versionadas para migração futura). */
  const STORAGE_KEYS = Object.freeze({
    todos: 'focus-tasks:todos:v1',
    filter: 'focus-tasks:filter:v1',
    theme: 'focus-tasks:theme:v1'
  });

  /** Detecta se o localStorage está utilizável (ex.: bloqueado em privado). */
  const isAvailable = () => {
    try {
      const probe = '__focus_tasks_probe__';
      global.localStorage.setItem(probe, '1');
      global.localStorage.removeItem(probe);
      return true;
    } catch (error) {
      return false;
    }
  };

  const available = isAvailable();

  /** Lê uma chave bruta. Retorna null se ausente/indisponível. */
  const get = (key) => {
    if (!available) return null;
    try {
      return global.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  };

  /** Grava uma chave bruta. Retorna true em sucesso. */
  const set = (key, value) => {
    if (!available) return false;
    try {
      global.localStorage.setItem(key, String(value));
      return true;
    } catch (error) {
      return false;
    }
  };

  /** Remove uma chave. Retorna true em sucesso. */
  const remove = (key) => {
    if (!available) return false;
    try {
      global.localStorage.removeItem(key);
      return true;
    } catch (error) {
      return false;
    }
  };

  /**
   * Lê e parseia JSON.
   * @returns {any|null} valor parseado ou `fallback` (null por padrão).
   */
  const getJSON = (key, fallback = null) => {
    const raw = get(key);
    if (raw === null) return fallback;

    try {
      return JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  };

  /** Serializa e grava um valor como JSON. Retorna true em sucesso. */
  const setJSON = (key, value) => {
    try {
      return set(key, JSON.stringify(value));
    } catch (error) {
      return false;
    }
  };

  FocusTasks.Storage = Object.freeze({
    keys: STORAGE_KEYS,
    available,
    get,
    set,
    remove,
    getJSON,
    setJSON
  });
})(window);
