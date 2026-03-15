<template>
  <UCard v-if="currentTodoList?.id">
    <!-- Панель инструментов с кнопками истории и действий -->
    <template #header>
      <div class="flex gap-2 items-center justify-between flex-wrap mb-4">
        <!-- Кнопки undo/redo -->
        <div class="flex gap-2 items-center">
          <UButton
            icon="i-lucide-undo"
            :disabled="!buttonsAvailable.canUndo"
            variant="ghost"
            color="secondary"
            @click="handleUndo"
          >
            Назад
          </UButton>
          <UButton
            icon="i-lucide-redo"
            :disabled="!buttonsAvailable.canRedo"
            variant="ghost"
            color="secondary"
            @click="handleRedo"
          >
            Вперед
          </UButton>
        </div>
        <div class="flex gap-2 items-center">
          <!-- Кнопка сохранения -->
          <UButton
            icon="i-lucide-save"
            color="primary"
            variant="solid"
            @click="$emit('save')"
            >Сохранить</UButton
          >

          <!-- Кнопка удаления списка -->
          <UButton
            icon="i-lucide-trash"
            color="warning"
            variant="solid"
            @click="$emit('remove')"
            >Удалить</UButton
          >

          <!-- Кнопка отмены редактирования -->
          <UButton
            icon="i-lucide-x"
            color="secondary"
            variant="solid"
            @click="$emit('cancel')"
            >Отмена</UButton
          >
        </div>
      </div>

      <!-- Поле редактирования заголовка -->
      <div class="flex gap-6 items-center">
        <UInput
          v-model="currentTodoList.title"
          placeholder="Заголовок списка"
          class="w-full"
          @keydown.enter="$event.target.blur()"
          @blur="saveToHistory"
        />
      </div>
    </template>

    <!-- Список задач -->
    <ul class="todo-detail__task-list">
      <li
        v-for="item in currentTodoList?.items || []"
        :key="item.id"
        class="flex items-center gap-2 mb-2"
      >
        <!-- Чекбокс статуса выполнения -->
        <UCheckbox v-model="item.complete" @change="saveToHistory" />

        <!-- Поле редактирования текста задачи -->
        <UInput
          v-model="item.text"
          placeholder="Текст задачи"
          class="flex-1"
          @keydown.enter="$event.target.blur()"
          @blur="handleSaveItem()"
        />

        <!-- Кнопка удаления задачи -->
        <UButton
          icon="i-lucide-trash"
          color="warning"
          variant="ghost"
          @click="handleRemoveItem(item.id)"
        />
      </li>
    </ul>

    <!-- Кнопка добавления новой задачи -->
    <div class="todo-detail__actions">
      <UButton icon="i-lucide-plus" variant="ghost" @click="addItem"
        >Добавить пункт</UButton
      >
    </div>
  </UCard>
</template>

<script setup lang="ts">
import { storeToRefs } from "pinia";
import type { ToDoList } from "~/types/common";

// Определяем события компонента
defineEmits(["remove", "save", "cancel"]);

// --- Работа с todo store ---
const toDoStore = useToDoStore();

// Модель текущего списка задач (v-model)
const currentTodoList = defineModel<ToDoList>({
  required: true,
  default: () => ({
    id: "",
    title: "",
    items: [],
  }),
});

// --- Работа с history store ---
const historyStore = useHistoryStore();
const { history, currentHistoryIndex } = storeToRefs(historyStore);

/**
 * Вычисляемые свойства для доступности кнопок undo/redo
 */
const buttonsAvailable = computed(() => {
  return {
    canUndo: currentHistoryIndex.value > 0,
    canRedo: currentHistoryIndex.value < history.value.length - 1,
  };
});

/**
 * Добавляет новую задачу в список
 */
function addItem() {
  toDoStore.removeEmptyItems(currentTodoList.value);

  currentTodoList.value.items?.push(toRaw(toDoStore.createNewTodo()));
  saveToHistory();
}

/**
 * Отменяет последнее действие
 */
function handleUndo() {
  historyStore.undo();
  const previousState = historyStore.getCurrentState();

  if (previousState) {
    currentTodoList.value = previousState;
    // toDoStore.saveToLocalStorage();
  }
}

/**
 * Повторяет отмененное действие
 */
function handleRedo() {
  historyStore.redo();
  const nextState = historyStore.getCurrentState();

  if (nextState) {
    currentTodoList.value = nextState;
    // toDoStore.saveToLocalStorage();
  }
}

/**
 * Удаляет задачу из списка
 * @param itemId - ID задачи для удаления
 */
function handleRemoveItem(itemId: string) {
  currentTodoList.value.items = currentTodoList.value.items?.filter(
    (item) => item.id !== itemId,
  );

  saveToHistory();
}

function handleSaveItem() {
  toDoStore.removeEmptyItems(currentTodoList.value);
  saveToHistory();
}

/**
 * Сохраняет текущее состояние в историю
 */
function saveToHistory() {
  historyStore.addToHistory(currentTodoList.value);
}

// Очищаем историю при изменении списка или при уходе со страницы
watch(
  currentTodoList,
  (newList, oldList) => {
    if (newList?.id !== oldList?.id) {
      historyStore.clear();
    }
  },
  { immediate: false },
);

onBeforeUnmount(() => {
  historyStore.clear();
});

onMounted(() => {
  historyStore.addToHistory(currentTodoList.value);
});
</script>
