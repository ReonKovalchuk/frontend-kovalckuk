import type { ToDoList } from "~/types/common";

/**
 * Store для управления историей изменений списка задач
 * Позволяет отменять и повторять действия (undo/redo)
 */
export const useHistoryStore = defineStore("history", () => {
  // Массив состояний списка для истории
  const history = ref<string[]>([]);
  // Текущий индекс в истории (указывает на текущее состояние)
  const currentHistoryIndex = ref(0);

  /**
   * Получает текущее состояние из истории
   * @returns Текущее состояние списка или null
   */
  function getCurrentState(): ToDoList | null {
    if (
      currentHistoryIndex.value >= 0 &&
      currentHistoryIndex.value < history.value.length
    ) {
      const stateString = history.value[currentHistoryIndex.value];
      if (!stateString) return null;
      try {
        return JSON.parse(stateString) as ToDoList;
      } catch (e) {
        console.error("Failed to parse history state:", e);
        return null;
      }
    }
    return null;
  }

  /**
   * Добавляет новое состояние в историю
   * Удаляет все "будущие" состояния, если мы не в конце истории
   * @param state - Состояние списка для сохранения
   */
  function addToHistory(state: ToDoList) {
    // If we are not at the end of the history, remove all "future" states
    if (currentHistoryIndex.value < history.value.length - 1) {
      history.value = history.value.slice(0, currentHistoryIndex.value + 1);
    }
    history.value.push(JSON.stringify(state));
    currentHistoryIndex.value = history.value.length - 1;
  }

  /**
   * Отменяет последнее действие (undo)
   */
  function undo() {
    if (currentHistoryIndex.value > 0) {
      currentHistoryIndex.value--;
    }
  }

  /**
   * Очищает всю историю
   */
  function clear() {
    history.value = [];
    currentHistoryIndex.value = -1;
  }

  /**
   * Повторяет отмененное действие (redo)
   */
  function redo() {
    if (currentHistoryIndex.value < history.value.length - 1) {
      currentHistoryIndex.value++;
    }
  }

  return {
    history,
    currentHistoryIndex,
    addToHistory,
    undo,
    redo,
    clear,
    getCurrentState,
  };
});
