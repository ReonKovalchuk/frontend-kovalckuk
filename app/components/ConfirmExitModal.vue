<template>
  <!-- Модальное окно подтверждения удаления -->
  <UModal
    v-model:open="modelValue"
    overlay
    title="У вас есть несохраненные изменения"
    ref="modal"
  >
    <!-- Сообщение с предупреждением -->
    <template #body>
      <p>Что вы хотите сделать перед выходом?</p>
    </template>

    <!-- Кнопки действий -->
    <template #footer>
      <UButton
        variant="solid"
        color="primary"
        icon="i-lucide-save"
        @click="$emit('confirm')"
      >
        Сохранить
      </UButton>
      <UButton
        variant="solid"
        color="warning"
        icon="i-lucide-x"
        @click="$emit('cancel')"
      >
        Не сохранять
      </UButton>
    </template>
  </UModal>
</template>

<script setup lang="ts">
// Определяем события компонента
defineEmits(["confirm", "cancel"]);

// Модель видимости модального окна (v-model)
const modelValue = defineModel<boolean>();
</script>
