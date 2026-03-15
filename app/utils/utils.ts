/**
 * Функция для глубокого сравнения объектов
 * Используется для проверки наличия изменений в состоянии
 * @param obj1 - Первый объект для сравнения
 * @param obj2 - Второй объект для сравнения
 * @returns true, если объекты идентичны, иначе false
 */
export function isEqual(obj1: any, obj2: any): boolean {
  return JSON.stringify(obj1) === JSON.stringify(obj2);
}
