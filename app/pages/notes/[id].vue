<template>
  <UContainer>
    <!-- Индикатор загрузки -->
    <Loader v-if="loading" />

    <!-- Компонент редактирования заметки -->
    <div v-else-if="currentTodoList">
      <TodoDetail
        v-model="currentTodoList"
        class="mt-4"
        @remove="showConfirmRemoveModal = true"
        @save="handleSave"
        @cancel="router.push('/')"
      />
    </div>

    <!-- Сообщение об ошибке, если заметка не найдена -->
    <div v-else class="flex flex-col justify-center h-100">
      <h2 class="text-red-500 mt-4 text-xl text-center">
        Заметка с таким ID не найдена.
      </h2>
    </div>
  </UContainer>

  <!-- Модальное окно подтверждения удаления -->
  <ConfirmRemoveModal
    v-model="showConfirmRemoveModal"
    @confirm="handleRemove()"
    @cancel="showConfirmRemoveModal = false"
  />
  <ConfirmExitModal
    v-model="showConfirmExitModal"
    @confirm="handleSaveBeforeExit"
    @cancel="handleNoSaveBeforeExit"
  ></ConfirmExitModal>
</template>

<script setup lang="ts">
import { useToDoStore } from "@/stores/todo";
import { storeToRefs } from "pinia";
import { computed, ref } from "vue";
import type { ToDoList } from "~/types/common";
import { isEqual } from "~/utils/utils";

const toast = useToast();

// Получаем роутер и параметры маршрута
const route = useRoute();
const router = useRouter();

// Работа с todo store
const toDoStore = useToDoStore();
const { lists } = storeToRefs(toDoStore);

// Вычисляем ID заметки из параметров маршрута
const listId = computed(() => route.params.id as string);

// Реактивное состояние текущей заметки
const currentTodoList = ref<ToDoList>();

// Состояние загрузки
const loading = ref(true);

// Начальное состояние для отслеживания изменений
const initialState = ref<ToDoList | null>();

// Состояние модального окна
const showConfirmRemoveModal = ref(false);
const showConfirmExitModal = ref(false);

/**
 * Обрабатывает удаление заметки
 */
function handleRemove() {
  if (!currentTodoList.value) return;
  showConfirmRemoveModal.value = false;
  toDoStore.removeList(currentTodoList.value.id);
  router.push("/");
}

/**
 * Обрабатывает ручное сохранение
 */
function handleSave() {
  toDoStore.removeEmptyItems(currentTodoList.value); // Удаляем пустые задачи перед сохранением
  if (
    !currentTodoList.value ||
    !Array.isArray(currentTodoList.value.items) ||
    !currentTodoList.value.items.length
  ) {
    toast.add({
      title: "Нет данных для сохранения",
      description: "Добавьте хотя бы одну задачу, чтобы сохранить заметку",
      icon: "i-lucide-alert-triangle",
      color: "warning",
    });
    return;
  }

  initialState.value = JSON.parse(JSON.stringify(toRaw(currentTodoList.value)));
  toDoStore.saveToLocalStorage();
  toast.add({
    title: "Успешно сохранено",
    icon: "i-lucide-check",
    color: "success",
  });
}

function handleSaveBeforeExit() {
  handleSave();
  showConfirmExitModal.value = false;
  initialState.value = null; // Сбрасываем начальное состояние, чтобы не показывать предупреждение при следующей навигации
  router.push("/");
}

function handleNoSaveBeforeExit() {
  showConfirmExitModal.value = false;
  initialState.value = null; // Сбрасываем начальное состояние, чтобы не показывать предупреждение при следующей навигации
  router.push("/");
}

// Загружаем данные при монтировании компонента
onMounted(() => {
  toDoStore.loadFromLocalStorage();
  const foundList = lists.value.find((list) => list.id === listId.value);

  if (foundList) {
    currentTodoList.value = toRaw(foundList);
  } else {
    currentTodoList.value = toDoStore.createNewList(listId.value);
  }
  initialState.value = JSON.parse(JSON.stringify(toRaw(currentTodoList.value)));

  loading.value = false;
});

// Предупреждение перед уходом со страницы при наличии несохраненных изменений
onBeforeRouteLeave((to, from) => {
  if (!initialState.value || !currentTodoList.value) return;
  if (!isEqual(toRaw(initialState.value), toRaw(currentTodoList.value))) {
    showConfirmExitModal.value = true;
    return false; // Блокируем навигацию, пока пользователь не примет решение
  }
});
</script>
